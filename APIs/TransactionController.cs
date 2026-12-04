using ForestLake.BPS.Repository.Implementation;
using ForestLake.BPS.Repository.Interface;
using ForestLake.BPS.Web.Controllers;
using ForestLake.BPS.Web.Utilities;
using ForestLake.CoreLib;
using ForestLake.CoreLib.Configs;
using ForestLake.CoreLib.Helpers;
using ForestLake.CoreLib.Models;
using ForestLake.CoreLib.ViewModels;
using ForestLake.CoreLib.ViewModels.PaymentOptions;
using ForestLake.CoreLib.ViewModels.PMS;
using Newtonsoft.Json;
using SelectPdf;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;
using System.Web;
using System.Web.Http;
using System.Net;
using HashidsNet;
using System.Web.Configuration;
using System.Net.NetworkInformation;
using System.Globalization;
using System.Net.Mail;
using iTextSharp.text;
using PayPal.Api;
using iTextSharp.text.pdf.parser.clipper;
using Microsoft.Ajax.Utilities;
using static iTextSharp.text.pdf.AcroFields;
using System.Web.Http.Results;
using Microsoft.AspNet.SignalR;
using Microsoft.AspNet.SignalR.Client;
using iTextSharp.text.pdf.qrcode;

namespace ForestLake.BPS.Web.APIs
{
    public class TransactionController : ApiController
    {
        private readonly IAppConfigRepository _appConfigRepository;
        private readonly ICustomerRepository _customerRepository;
        private readonly Repository.Interface.IRoleRepository _roleRepository;
        private readonly IUserRepository _userRepository;
        private readonly IIntermentAppointmentRepository _intermentAppointmentRepository;
        private readonly IReferenceRepository _referenceRepository;
        private readonly IPaymentTransactionRepository _paymentTransactionRepository;
        private readonly ITempLotBookingRepository _tempLotBookingRepository;
        private readonly IBookingPaymentTermDetailRepository _bookingPaymentTermRepository;
        private readonly ITempLotTransactionRepository _tempLotTransactionRepository;
        private readonly IProjectClassificationRepository _projectClassificationRepository;
        private readonly IOTPRepository _oTPRepository;
        private readonly ISMSLogRepository _smsLogRepository;
        private readonly IPaymentExpressRepository _PayExpressRepository;
        private readonly ICartRepository _CartRepository;
        private readonly ICartDetailsRepository _CartDetailsRepository;
        private readonly IPaymentTransactionHeaderRepository _PaymentTransactionHeaderRepository;
        private readonly INewCustomersRepository _NewCustomersRepository;
        private readonly IFilteredTerms _filteredTermsRepository;
        private readonly ILotBookingLogsRepository _lotBookingLogsRepository;
        private readonly IVoucherCodesRepository _voucherCodesRepository;
        private readonly IIntermentAppointmentDetailsRepository _intermentAppointmentDetailsRepository;
        private readonly IIntermentFeesRepository _intermentFeeRepository;
        private readonly IIntermentRequirementsRepository _intermentRequirementsRepository;

        public TransactionController()
        {
            AppDbContext context = new AppDbContext();
            _appConfigRepository = new AppConfigRepository(context);
            _customerRepository = new CustomerRepository(context);
            _roleRepository = new RoleRepository(context);
            _userRepository = new UserRepository(context);
            _referenceRepository = new ReferenceRepository(context);
            _intermentAppointmentRepository = new IntermentAppointmentRepository(context);
            _paymentTransactionRepository = new PaymentTransactionRepository(context);
            _tempLotBookingRepository = new TempLotBookingRepository(context);
            _bookingPaymentTermRepository = new BookingPaymentTermDetailRepository(context);
            _tempLotTransactionRepository = new TempLotTransactionRepository(context);
            _projectClassificationRepository = new ProjectClassificationRepository(context);
            _oTPRepository = new OTPRepository(context);
            _smsLogRepository = new SMSLogRepository(context);
            _PayExpressRepository = new PaymentExpressRepository(context);
            _CartRepository = new CartRepository(context);
            _CartDetailsRepository = new CartDetailsRepository(context);
            _PaymentTransactionHeaderRepository = new PaymentTransactionHeaderRepository(context);
            _NewCustomersRepository = new NewCustomersRepository(context);
            _filteredTermsRepository = new FilteredTermsRepository(context);
            _lotBookingLogsRepository = new LotBookingLogsRepository(context);
            _voucherCodesRepository = new VoucherCodesRepository(context);
            _intermentAppointmentDetailsRepository = new IntermentAppointmentDetailsRepository(context);
            _intermentFeeRepository = new IntermentFeesRepository(context);
            _intermentRequirementsRepository = new IntermentRequirementsRepository(context);
        }

        #region Book Lot  
        //Agent Portal
        [HttpGet]
        public MessageResponse APSendAgentData(string url, string refid, string agentid, string ip_address, string device, string status, string browser)
        {
            MessageResponse result = new MessageResponse();

            //var httpRequest = (HttpWebRequest)WebRequest.Create("https://agentadmin.forestlakeonline.com/api/track");
            //httpRequest.Method = "POST";

            //httpRequest.Accept = "application/json";
            //httpRequest.Headers["Authorization"] = "Bearer jW2d7836loo6n7xAWdje0aDDtyo6jgrnfEDjhrei33w9ww56GDwcdy5e448dGH2";
            //httpRequest.ContentType = "application/json";

            //var data = @"{ 
            //  ""url"":""https://portal.forestlakeparks.com/LotBooking/BookLot?pc=BAC"", 
            //  ""refid"":""0000001"", 
            //  ""agentid"":""BAC-AGT0000001"", 
            //  ""ip_address"":""49.144.111.63"", 
            //  ""device"":""Desktop"", 
            //  ""status"":""0"", 
            //  ""browser"":""Chrome"" 
            //}";

            //using (var streamWriter = new StreamWriter(httpRequest.GetRequestStream()))
            //{
            //    streamWriter.Write(data);
            //}

            //var httpResponse = (HttpWebResponse)httpRequest.GetResponse();
            //using (var streamReader = new StreamReader(httpResponse.GetResponseStream()))
            //{
            //    result.Messages.Add(streamReader.ReadToEnd());
            //}

            //result.Messages.Add(httpResponse.StatusCode.ToString());


            return result;
        }

        private String SetSeriesNo(string code, int series, int digits)
        {
            String result = String.Empty;
            if (series.ToString().Length == digits)
            {
                result = String.Format("{0}{1}{2}", code, DateTime.Now.Year, series);
            }
            else
            {
                var leadingZero = String.Empty;
                var seriesLength = series.ToString().Length;
                for (int i = seriesLength; i < digits; i++)
                {
                    leadingZero = leadingZero + "0";
                }
                result = String.Format("{0}{1}{2}", code, DateTime.Now.Year, leadingZero + series.ToString());
            }

            return result;
        }

        private PMSContractModel SetContractModel(ContractInfoViewModel contract)
        {
            var discount = contract.Discount; //discount computed from payment plan selected
            PMSContractModel contractModel = new PMSContractModel()
            {
                Id = Guid.NewGuid(),
                CompositeKey = DateTime.Today.ToString("yyyyMMdd"),
                TotalPriceAmount = contract.TotalPriceAmount,
                DiscountOne = discount,
                DiscountTwo = 0,
                InventoryDiscount = contract.InventoryDiscount,
                //LotListPrice = (contract.TotalPriceAmount - (contract.InventoryDiscount + discount)) - (contract.MCFReservedOne + contract.VatOne),
                LotListPrice = 0,
                McfPercent = contract.MCFPercent,
                McfReserved = contract.MCFReservedOne,
                McfReservedTwo = contract.MCFReservedTwo,
                MaintenanceCareFundDetailId = contract.MCFId,
                MaintenanceCareFundDetailKey = contract.MCFKey,
                VatPercent = contract.VATPercent,
                VatAccrued = contract.VatOne,
                VatAccruedTwo = contract.VatTwo,
                TaxSetupId = contract.TaxId,
                TaxSetupKey = contract.TaxKey,
                CollectorDetailId = contract.CollectorDetailId.Value,
                CollectorDetailKey = contract.CollectorDetailKey,
                AgentId = contract.AgentId,
                AgentKey = contract.AgentKey
            };

            Decimal ntp = contractModel.TotalPriceAmount - contractModel.InventoryDiscount;

            if (contractModel.McfReserved == 0)
            {
                contractModel.McfReserved = ntp * contractModel.McfPercent;
                contractModel.McfReservedTwo = contractModel.McfReserved;
            }

            Decimal ntpLessMCF = ntp - contractModel.McfReserved;

            contractModel.VatAccrued = (ntpLessMCF / (1 + contractModel.VatPercent)) * contractModel.VatPercent;
            contractModel.VatAccruedTwo = contractModel.VatAccrued;

            contractModel.LotListPrice = ntpLessMCF - contractModel.VatAccrued;

            return contractModel;
        }

        [HttpGet]
        public async Task<BookingMessageViewModel> GetSDAgent(String projectCode)
        {
            BookingMessageViewModel result = new BookingMessageViewModel();
            String agentCode = "SD_AGENT_" + projectCode + "";
            Reference agentSDCode = _referenceRepository.GetByReferenceCode(agentCode);
            if (agentSDCode.IsSomething())
            {
                result.AgentSDCode = agentSDCode.Name;
                result.IsSuccessful = true;
            }

            return result;
        }

        #endregion

        #region Customer


        [HttpGet]
        public Reference GetDitoList()
        {
            return _referenceRepository.GetByReferenceCode("DITO_NUMBER");
        }
        public async Task<Boolean> IsOTPValid(string number, String otpInput)
        {
            Boolean result = false;

            OTP otp = _oTPRepository.GetOTPBy(number);

            if (otp.IsSomething())
            {
                OTPResponse oTPResponse = await APIHandler.ChallengeOTP(otp.SessionId, otpInput);
                if (oTPResponse.IsSomething())
                {
                    if (oTPResponse.TokenStatus.IsSomething() && oTPResponse.TokenStatus.ToUpper() == "MATCHED")
                    {
                        result = true;
                    }
                    else if (otpInput == otp.EmailOTPCode)
                    {
                        result = true;
                    }
                    else
                    {
                        result = false;
                    }

                    otp.TokenStatus = oTPResponse.TokenStatus;
                    _oTPRepository.Update(otp);
                }
            }


            return result;
        }

        public async Task<MessageResponse> SendInquiry([FromBody] ContactInfoViewModel param)
        {
            MessageResponse result = new MessageResponse();
            result.IsSuccessful = true;
            try
            {
                if (param.HasCustomerPortal == "No")
                {
                    param.Username = "No Customer Portal Account";
                }
                String message = String.Format("<html><body><h3>" + param.Message + "</h3><h4 style='margin:0px'>Project: " + param.Project + "</h4><h4 style='margin:0px'>Purchase Agreement Number: " + param.PurchaseAgreementNumber + "</h4><h4 style='margin:0px'>Has a Customer Portal Account?: " + param.HasCustomerPortal + "</h4><h4 style='margin:0px'>Username: " + param.Username + "</h4><h4 style='margin:0px'>Full name: " + param.Name + "</h4><h4 style='margin:0px'>Email address: " + param.Email + "</h4><h4 style='margin:0px'>Mobile number: " + param.ContactNo + "</h4></body></html>");
                String emailTo = param.Email;
                String emailSubject = "MyForestLake Customer Portal Notification";

                String staticMessage = String.Format("<html><body><h3>Good day " + param.Name + ",</h3><h3>This is to acknowledge the receipt of your inquiries. We will address your query within 24-48 hours.</h3><h3>Thank you and God bless,</h3><h3>ForestLake Memorial Parks</h3></body></html>");
                String staticEmailTo = _appConfigRepository.GetCode("CONTACT_US_EMAIL_RECEIVER").Value;

                List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();

                if (param.Email.IsSomething())
                {
                    await EmailSender.SendMailAsync(staticMessage, emailSubject, emailTo, attachments);
                }

                await EmailSender.SendMailAsync(message, emailSubject, staticEmailTo, attachments);
            }
            catch (Exception ex)
            {
                LogUtility.WriteLog(LogUtility.Types.Exception, "Contact Us", ex.Message);
                result.Messages.Add(ex.Message);
            }

            return result;
        }
        public async Task<MessageResponse> CreateCustomer([FromBody] CustomerCompleteInfoViewModel param)
        {
            MessageResponse result = new MessageResponse();

            try
            {
                if (param.MobileNumber.IsSomething())
                {
                    param.MobileNumber = param.MobileNumber.Contains("+") ? param.MobileNumber.Replace("+", "") : param.MobileNumber;
                    param.MobileNumber = param.MobileNumber.Trim();
                }

                if (param.ContactContactNumber.IsSomething())
                {
                    param.ContactContactNumber = param.ContactContactNumber.Contains("+") ? param.ContactContactNumber.Replace("+", "") : param.ContactContactNumber;
                    param.ContactContactNumber = param.ContactContactNumber.Trim();
                }

                Boolean isValid = true;
                List<String> errorMessage = new List<string>();
                isValid = _customerRepository.ValidateCustomerRegistration(param, out errorMessage);

                //if (isValid)
                //{
                //    isValid = await IsOTPValid(param.MobileNumber, param.OTP);
                //    if (!isValid)
                //    {
                //        errorMessage.Add("Your OTP input is either invalid or expired. Please make sure to input correct OTP and submit form before OTP expires.");
                //    }
                //}

                if (isValid)
                {
                    Customer model = new Customer()
                    {
                        FirstName = param.FirstName,
                        MiddleName = param.MiddleName,
                        LastName = param.LastName,
                        MobileNumber = param.MobileNumber,
                        EmailAddress = param.EmailAddress,
                        Birthdate = param.Birthdate,
                        PlaceOfBirth = param.PlaceOfBirth.ToUpper(),
                        Occupation = param.Occupation,
                        CivilStatusIdKey = param.CivilStatusIdKey,
                        NationalityIdKey = param.NationalityIdKey,
                        Gender = param.Gender,
                        BarangayIdKey = param.BarangayIdKey,
                        ProvinceIdKey = param.ProvinceIdKey,
                        TownCityIdKey = param.TownCityIdKey,
                        PostalAddressTypeIdKey = param.PostalAddressTypeIdKey,
                        DistrictIdKey = param.DistrictIdKey,
                        Street = param.Street,
                        Country = param.Country,
                        BillingInformationCountry = param.BillingInformationCountry,
                        BillingInformationBarangayIdKey = param.BillingInformationBarangayIdKey,
                        BillingInformationProvinceIdKey = param.BillingInformationProvinceIdKey,
                        BillingInformationTownCityIdKey = param.BillingInformationTownCityIdKey,
                        BillingInformationDistrictIdKey = param.BillingInformationDistrictIdKey,
                        BillingInformationStreet = param.BillingInformationStreet,
                        ContactFirstName = param.ContactFirstName,
                        ContactMiddleName = param.ContactMiddleName,
                        ContactLastName = param.ContactLastName,
                        ContactRelation = param.ContactRelation,
                        ContactContactNumber = param.ContactContactNumber,
                        ContactDateOfBirth = (param.ContactFirstName.IsSomething() || param.ContactLastName.IsSomething() || param.ContactMiddleName.IsSomething()
                                                 || param.ContactContactNumber.IsSomething() || param.ContactRelation.IsSomething()) && param.ContactDateOfBirth.IsNothing()
                                                 ? DateTime.Now : param.ContactDateOfBirth
                    };


                    model.FirstName = model.FirstName.ToUpper();
                    model.MiddleName = model.MiddleName.ToUpper();
                    model.LastName = model.LastName.ToUpper();
                    model.Occupation = model.Occupation.ToUpper();

                    if (model.BillingInformationStreet.IsSomething())
                    {
                        model.BillingInformationStreet = model.BillingInformationStreet.ToUpper();
                    }
                    if (model.ContactFirstName.IsSomething())
                    {
                        model.ContactFirstName = model.ContactFirstName.ToUpper();
                    }
                    if (model.ContactMiddleName.IsSomething())
                    {
                        model.ContactMiddleName = model.ContactMiddleName.ToUpper();
                    }
                    if (model.ContactLastName.IsSomething())
                    {
                        model.ContactLastName = model.ContactLastName.ToUpper();
                    }
                    if (model.ContactRelation.IsSomething())
                    {
                        model.ContactRelation = model.ContactRelation.ToUpper();
                    }

                    //String password = HashUtility.GenerateHash();
                    User user = new User()
                    {
                        PasswordHash = Cryptography.GetMd5Hash(String.Concat(Cryptography.Encrypt(param.Username, true), Cryptography.Encrypt(param.Password, true))),
                        IsFirstLogIn = true,
                        IsActive = true,
                        IsVerified = true,
                        CreatedBy = model.EmailAddress,
                        VerificationExpiration = DateTime.Now.AddMinutes(20),
                        ProjectCodes = param.UserProjectCodes.IsSomething() ? param.UserProjectCodes : String.Empty,
                        Username = param.Username,
                        IsAgent = param.IsAgent ? true : false,
                        DefaultAgentID = param.DefaultAgentID,
                        AgentLevelCode = param.AgentLevelCode,
                    };

                    model.User = user;


                    model.CreatedBy = param.Username;
                    result = _customerRepository.Create(model);

                    if (result.IsSuccessful)
                    {
                        if (model.EmailAddress.IsSomething())
                        {
                            String subject = "Welcome to MyForestLake Customer Portal";
                            String message = EmailSender.UserRegistrationSuccessTemplate(param.Username, param.Password, String.Format("{0} {1} {2}", model.LastName + ", ", model.FirstName, model.MiddleName));
                            List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                            EmailSender.SendMail(message, subject, model.EmailAddress, attachments);
                        }

                        if (model.MobileNumber.IsSomething())
                        {
                            await SMSUtility.Send(new SMSParam()
                            {
                                TemplateCode = "SMS_TEMPLATE_SUCCESSFUL_REGISTRATION",
                                //CustomerName = String.Format("{0}, {1} {2}", model.LastName, model.FirstName, model.MiddleName),
                                CustomerName = model.FirstName,
                                MobileNumber = model.MobileNumber
                            });
                        }

                    }
                }
                else
                {
                    result.Messages.AddRange(errorMessage);
                }
            }
            catch (Exception ex)
            {
                LogUtility.WriteLog(LogUtility.Types.Exception, "Customer Creation", ex.Message);
                result.Messages.Add(ex.Message);
            }


            return result;
        }

        public async Task<MessageResponse> CreateExistingCustomer([FromBody] CreateExistingCustomerViewModel model)
        {
            MessageResponse result = new MessageResponse();

            try
            {
                model.PANo = Helpers.CompletePANo(model.PANo);

                result.IsSuccessful = true;

                if (model.MobileNo.IsSomething())
                {
                    model.MobileNo = model.MobileNo.Contains("+") ? model.MobileNo.Replace("+", "") : model.MobileNo;
                    model.MobileNo = model.MobileNo.Trim();
                }

                if (_userRepository.GetByUsername(model.Username).IsSomething())
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Username already exist in our records.");
                }
                if (_customerRepository.GetByMobileNumber(model.MobileNo).IsSomething())
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Mobile number already exist in our records.");
                }
                if (model.EmailAddress.IsSomething() && _customerRepository.GetCustomerByEmail(model.EmailAddress).IsSomething())
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Email address already exist in our records.");
                }

                if (result.IsSuccessful)
                {
                    ExistingCustomerViewModel pmsCustomer = await APIHandler.GetPMSItem<ExistingCustomerViewModel>(String.Format("api/Reference/GetProspectByName?email={0}&paNo={1}&projectCode={2}&firstName={3}&lastName={4}&birthdate={5}&mobileNo={6}", String.Empty, model.PANo, model.Project, model.FirstName, model.LastName, model.Birthdate, model.MobileNo));

                    if (pmsCustomer.IsSomething())
                    {
                        String custEmail = Helpers.IsValidEmail(pmsCustomer.EmailAddress) ? pmsCustomer.EmailAddress : String.Empty;

                        Customer customer = new Customer()
                        {
                            FirstName = pmsCustomer.FirstName,
                            MiddleName = pmsCustomer.MiddleName,
                            LastName = pmsCustomer.Surname,
                            MobileNumber = model.MobileNo,
                            EmailAddress = model.EmailAddress.IsSomething() ? model.EmailAddress : custEmail,
                            Birthdate = pmsCustomer.DateOfBirth,
                            Occupation = String.Empty,
                            CivilStatusIdKey = ParseIdUtility.IdKey(pmsCustomer.CivilStatus.Id, pmsCustomer.CivilStatus.Key),
                            NationalityIdKey = ParseIdUtility.IdKey(pmsCustomer.Nationality.Id, pmsCustomer.Nationality.Key),
                            Gender = pmsCustomer.Gender,
                            BarangayIdKey = ParseIdUtility.IdKey(pmsCustomer.Barangay.Id, pmsCustomer.Barangay.Key),
                            ProvinceIdKey = ParseIdUtility.IdKey(pmsCustomer.Province.Id, pmsCustomer.Province.Key),
                            TownCityIdKey = ParseIdUtility.IdKey(pmsCustomer.TownOrCity.Id, pmsCustomer.TownOrCity.Key),
                            PostalAddressTypeIdKey = ParseIdUtility.IdKey(pmsCustomer.PostalAddressType.Id, pmsCustomer.PostalAddressType.Key),
                            DistrictIdKey = pmsCustomer.District.IsSomething() ? ParseIdUtility.IdKey(pmsCustomer.District.Id, pmsCustomer.District.Key) : String.Empty,
                            Street = pmsCustomer.Street,
                            Country = "PHL",
                            BillingInformationCountry = "PHL",
                            BillingInformationBarangayIdKey = ParseIdUtility.IdKey(pmsCustomer.Barangay.Id, pmsCustomer.Barangay.Key),
                            BillingInformationProvinceIdKey = ParseIdUtility.IdKey(pmsCustomer.Province.Id, pmsCustomer.Province.Key),
                            BillingInformationTownCityIdKey = ParseIdUtility.IdKey(pmsCustomer.TownOrCity.Id, pmsCustomer.TownOrCity.Key),
                            BillingInformationDistrictIdKey = pmsCustomer.District.IsSomething() ? ParseIdUtility.IdKey(pmsCustomer.District.Id, pmsCustomer.District.Key) : String.Empty,
                            BillingInformationStreet = pmsCustomer.Street,
                            ContactFirstName = String.Empty,
                            ContactMiddleName = String.Empty,
                            ContactLastName = String.Empty,
                            ContactRelation = String.Empty,
                            ContactContactNumber = String.Empty,
                            ContactDateOfBirth = DateTime.Now
                        };

                        CustomerCompleteInfoViewModel param = new CustomerCompleteInfoViewModel(customer);
                        param.Username = model.Username;
                        param.UserProjectCodes = model.Project;
                        param.OTP = model.OTP;
                        param.Password = model.Password;

                        result = await CreateCustomer(param);

                        //if (result.IsSuccessful)
                        //{
                        //    if (model.EmailAddress.IsSomething())
                        //    {
                        //        PMSProspectModel pMSProspect = new PMSProspectModel()
                        //        {
                        //            Id = pmsCustomer.Id,
                        //            CompositeKey = pmsCustomer.Key,
                        //            FirstName = pmsCustomer.FirstName,
                        //            Surname = pmsCustomer.Surname,
                        //            DateOfBirth = pmsCustomer.DateOfBirth,
                        //            EmailAddress = customer.EmailAddress,
                        //            LastModifiedBy = customer.EmailAddress,
                        //            ProjectCode = model.Project
                        //        };

                        //        await PSC_UpdateCustomerInfo(pMSProspect);
                        //    }

                        //}

                    }
                    else
                    {
                        result.IsSuccessful = false;
                        result.Messages.Add("Account was not found in our records. If you want to verify your account you may use our Contact Us page.");

                    }
                }
            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                result.Messages.Add(ex.Message);
                LogUtility.WriteLog(LogUtility.Types.Exception, "Create Existing Customer", ex.Message);
            }

            return result;
        }

        public async Task<MessageResponse> CreateExistingCustomerWithNoRegisteredNumber([FromBody] CreateExistingCustomerViewModel model)
        {
            MessageResponse result = new MessageResponse();
            string empty = null;
            try
            {
                //model.PANo = Helpers.CompletePANo(model.PANo);

                result.IsSuccessful = true;

                if (model.MobileNo.IsSomething())
                {
                    model.MobileNo = model.MobileNo.Contains("+") ? model.MobileNo.Replace("+", "") : model.MobileNo;
                    model.MobileNo = model.MobileNo.Trim();
                }

                if (_userRepository.GetByUsername(model.Username).IsSomething())
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Username already exist in our records.");
                }
                if (_customerRepository.GetByMobileNumber(model.MobileNo).IsSomething())
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Mobile number already exist in our records.");
                }

                if (result.IsSuccessful)
                {
                    var pmsCustomerList = await APIHandler.GetPMSList<ExistingCustomerViewModel>(String.Format("api/Reference/GetProspectByIdSite?ProspectId={0}&Site={1}", model.ProspectId, model.Project));

                    var pmsCustomer = pmsCustomerList.FirstOrDefault();

                    //ExistingCustomerViewModel pmsCustomer = await APIHandler.GetPMSItem<ExistingCustomerViewModel>(String.Format("api/Reference/GetProspectByName?email={0}&nullpaNo={1}&projectCode={2}&firstName={3}&lastName={4}&birthdate={5}&mobileNo={6}", empty, model.PANo, model.Project, model.FirstName, model.LastName, Convert.ToDateTime(model.Birthdate), empty));

                    if (pmsCustomer.IsSomething())
                    {
                        String custEmail = Helpers.IsValidEmail(pmsCustomer.EmailAddress) ? pmsCustomer.EmailAddress : String.Empty;

                        Customer customer = new Customer()
                        {
                            FirstName = pmsCustomer.FirstName,
                            MiddleName = pmsCustomer.MiddleName,
                            LastName = pmsCustomer.Surname,
                            MobileNumber = model.MobileNo,
                            EmailAddress = model.EmailAddress.IsSomething() ? model.EmailAddress : custEmail,
                            Birthdate = pmsCustomer.DateOfBirth,
                            PlaceOfBirth = pmsCustomer.PlaceOfBirth,
                            Occupation = String.Empty,
                            CivilStatusIdKey = ParseIdUtility.IdKey(pmsCustomer.CivilStatus.Id, pmsCustomer.CivilStatus.Key),
                            NationalityIdKey = ParseIdUtility.IdKey(pmsCustomer.Nationality.Id, pmsCustomer.Nationality.Key),
                            Gender = pmsCustomer.Gender,
                            BarangayIdKey = ParseIdUtility.IdKey(pmsCustomer.Barangay.Id, pmsCustomer.Barangay.Key),
                            ProvinceIdKey = ParseIdUtility.IdKey(pmsCustomer.Province.Id, pmsCustomer.Province.Key),
                            TownCityIdKey = ParseIdUtility.IdKey(pmsCustomer.TownOrCity.Id, pmsCustomer.TownOrCity.Key),
                            PostalAddressTypeIdKey = ParseIdUtility.IdKey(pmsCustomer.PostalAddressType.Id, pmsCustomer.PostalAddressType.Key),
                            DistrictIdKey = pmsCustomer.District.IsSomething() ? ParseIdUtility.IdKey(pmsCustomer.District.Id, pmsCustomer.District.Key) : String.Empty,
                            Street = pmsCustomer.Street,
                            Country = "PHL",
                            BillingInformationCountry = "PHL",
                            BillingInformationBarangayIdKey = ParseIdUtility.IdKey(pmsCustomer.Barangay.Id, pmsCustomer.Barangay.Key),
                            BillingInformationProvinceIdKey = ParseIdUtility.IdKey(pmsCustomer.Province.Id, pmsCustomer.Province.Key),
                            BillingInformationTownCityIdKey = ParseIdUtility.IdKey(pmsCustomer.TownOrCity.Id, pmsCustomer.TownOrCity.Key),
                            BillingInformationDistrictIdKey = pmsCustomer.District.IsSomething() ? ParseIdUtility.IdKey(pmsCustomer.District.Id, pmsCustomer.District.Key) : String.Empty,
                            BillingInformationStreet = pmsCustomer.Street,
                            ContactFirstName = String.Empty,
                            ContactMiddleName = String.Empty,
                            ContactLastName = String.Empty,
                            ContactRelation = String.Empty,
                            ContactContactNumber = String.Empty,
                            ContactDateOfBirth = DateTime.Now
                        };

                        CustomerCompleteInfoViewModel param = new CustomerCompleteInfoViewModel(customer);
                        param.Username = model.Username;
                        param.UserProjectCodes = model.Project;
                        param.OTP = model.OTP;
                        param.Password = model.Password;

                        result = await CreateCustomer(param);

                        if (result.IsSuccessful)
                        {
                            if (model.MobileNo.IsSomething())
                            {
                                PMSProspectModel pMSProspect = new PMSProspectModel()
                                {
                                    Id = pmsCustomer.Id,
                                    CompositeKey = pmsCustomer.Key,
                                    FirstName = pmsCustomer.FirstName,
                                    Surname = pmsCustomer.Surname,
                                    DateOfBirth = pmsCustomer.DateOfBirth,
                                    MobileNumber = customer.MobileNumber,
                                    LastModifiedBy = model.Username,
                                    ProjectCode = model.Project
                                };

                                await PSC_UpdateCustomerInfo(pMSProspect);
                            }

                            if (model.IsFromSMSNotifier)
                            {
                                NewCustomers newCustomers = _NewCustomersRepository.GetByProspectId(model.ProspectId);
                                newCustomers.IsVerified = true;
                                result = _NewCustomersRepository.Update(newCustomers);
                            }
                        }

                    }
                    else
                    {
                        result.IsSuccessful = false;
                        result.Messages.Add("Account was not found in our records. If you want to verify your account you may use our Contact Us page.");

                    }
                }
            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                result.Messages.Add(ex.Message);
                LogUtility.WriteLog(LogUtility.Types.Exception, "Create Existing Customer", ex.Message);
            }

            return result;
        }
        

        public async Task<MessageResponse> CreatePortalAccountForAgent([FromBody] CreateExistingCustomerViewModel model)
        {
            MessageResponse result = new MessageResponse();
            string empty = null;
            try
            {
                //model.PANo = Helpers.CompletePANo(model.PANo);

                result.IsSuccessful = true;

                if (model.MobileNo.IsSomething())
                {
                    model.MobileNo = model.MobileNo.Contains("+") ? model.MobileNo.Replace("+", "") : model.MobileNo;
                    model.MobileNo = model.MobileNo.Trim();
                }

                if (_userRepository.GetByUsername(model.Username).IsSomething())
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Username already exist in our records.");
                }
                if (_customerRepository.GetByMobileNumber(model.MobileNo).IsSomething())
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Mobile number already exist in our records.");
                }

                if (result.IsSuccessful)
                {
                    var pmsCustomerList = await APIHandler.GetPMSItem<ExistingAgentViewModel>(String.Format("api/Reference/GetAgentIdCodeSite?code={0}&projectCode={1}", model.SelectedAgentID, model.Project));

                    var pmsCustomer = pmsCustomerList;

                    //ExistingCustomerViewModel pmsCustomer = await APIHandler.GetPMSItem<ExistingCustomerViewModel>(String.Format("api/Reference/GetProspectByName?email={0}&nullpaNo={1}&projectCode={2}&firstName={3}&lastName={4}&birthdate={5}&mobileNo={6}", empty, model.PANo, model.Project, model.FirstName, model.LastName, Convert.ToDateTime(model.Birthdate), empty));

                    if (pmsCustomer.IsSomething())
                    {
                        String custEmail = Helpers.IsValidEmail(pmsCustomer.EmailAddress) ? pmsCustomer.EmailAddress : String.Empty;

                        Customer customer = new Customer()
                        {
                            FirstName = pmsCustomer.FirstName,
                            MiddleName = pmsCustomer.MiddleName,
                            LastName = pmsCustomer.Surname,
                            MobileNumber = model.MobileNo,
                            EmailAddress = model.EmailAddress.IsSomething() ? model.EmailAddress : custEmail,
                            Birthdate = pmsCustomer.DateOfBirth,
                            PlaceOfBirth = pmsCustomer.PlaceOfBirth,
                            Occupation = "NA",
                            CivilStatusIdKey = ParseIdUtility.IdKey(pmsCustomer.CivilStatus.Id, pmsCustomer.CivilStatus.Key),
                            NationalityIdKey = ParseIdUtility.IdKey(pmsCustomer.Nationality.Id, pmsCustomer.Nationality.Key),
                            Gender = pmsCustomer.Gender,
                            BarangayIdKey = ParseIdUtility.IdKey(pmsCustomer.Barangay.Id, pmsCustomer.Barangay.Key),
                            ProvinceIdKey = ParseIdUtility.IdKey(pmsCustomer.Province.Id, pmsCustomer.Province.Key),
                            TownCityIdKey = ParseIdUtility.IdKey(pmsCustomer.TownOrCity.Id, pmsCustomer.TownOrCity.Key),
                            PostalAddressTypeIdKey = ParseIdUtility.IdKey(pmsCustomer.PostalAddressType.Id, pmsCustomer.PostalAddressType.Key),
                            DistrictIdKey = pmsCustomer.District.IsSomething() ? ParseIdUtility.IdKey(pmsCustomer.District.Id, pmsCustomer.District.Key) : String.Empty,
                            Street = "NA",
                            Country = "PHL",
                            BillingInformationCountry = "PHL",
                            BillingInformationBarangayIdKey = ParseIdUtility.IdKey(pmsCustomer.Barangay.Id, pmsCustomer.Barangay.Key),
                            BillingInformationProvinceIdKey = ParseIdUtility.IdKey(pmsCustomer.Province.Id, pmsCustomer.Province.Key),
                            BillingInformationTownCityIdKey = ParseIdUtility.IdKey(pmsCustomer.TownOrCity.Id, pmsCustomer.TownOrCity.Key),
                            BillingInformationDistrictIdKey = pmsCustomer.District.IsSomething() ? ParseIdUtility.IdKey(pmsCustomer.District.Id, pmsCustomer.District.Key) : String.Empty,
                            BillingInformationStreet = pmsCustomer.Street,
                            ContactFirstName = String.Empty,
                            ContactMiddleName = String.Empty,
                            ContactLastName = String.Empty,
                            ContactRelation = String.Empty,
                            ContactContactNumber = String.Empty,
                            ContactDateOfBirth = DateTime.Now,
                            
                        };

                        CustomerCompleteInfoViewModel param = new CustomerCompleteInfoViewModel(customer);
                        param.Username = model.Username;
                        param.UserProjectCodes = model.Project;
                        param.OTP = model.OTP;
                        param.Password = model.Password;
                        param.IsAgent = true;
                        param.DefaultAgentID = model.DefaultAgentID;
                        param.DefaultAgentID = model.DefaultAgentID;
                        param.AgentLevelCode = model.AgentLevelCode;

                        result = await CreateCustomer(param);

                        if (result.IsSuccessful)
                        {

                            if (model.IsFromSMSNotifier)
                            {
                                NewCustomers newCustomers = _NewCustomersRepository.GetByProspectId(model.ProspectId);
                                newCustomers.IsVerified = true;
                                result = _NewCustomersRepository.Update(newCustomers);
                            }
                        }

                    }
                    else
                    {
                        result.IsSuccessful = false;
                        result.Messages.Add("Account was not found in our records. If you want to verify your account you may use our Contact Us page.");

                    }
                }
            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                result.Messages.Add(ex.Message);
                LogUtility.WriteLog(LogUtility.Types.Exception, "Create Existing Customer", ex.Message);
            }

            return result;
        }

        public async Task<MessageResponse> ValidateCustomer(ValidateCustomerViewModel model)
        {
            MessageResponse result = new MessageResponse();
            result.IsSuccessful = true;

            model.PANo = Helpers.CompletePANo(model.PANo);

            if (model.MobileNo.IsSomething())
            {
                model.MobileNo = model.MobileNo.Contains("+") ? model.MobileNo.Replace("+", "").Trim() : model.MobileNo.Trim();
            }

            if (_customerRepository.GetByUsername(model.Username).IsSomething())
            {
                result.IsSuccessful = false;
                result.Messages.Add("Username already exists in our records.");
            }

            if (model.EmailAddress.IsSomething())
            {
                if (_customerRepository.GetCustomerByEmail(model.EmailAddress).IsSomething())
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Email already exists in our records.");
                }
            }


            if (_customerRepository.GetByMobileNumber(model.MobileNo).IsSomething())
            {
                result.IsSuccessful = false;
                result.Messages.Add("Mobile number exists in our records.");
            }

            if (model.IsCustomerExisting)
            {
                ExistingCustomerViewModel pmsCustomer = await APIHandler.GetPMSItem<ExistingCustomerViewModel>(String.Format("api/Reference/GetProspectByName?email={0}&paNo={1}&projectCode={2}&firstName={3}&lastName={4}&birthdate={5}&mobileNo={6}", String.Empty, model.PANo, model.Project, model.FirstName, model.LastName, model.Birthdate, model.MobileNo));
                if (pmsCustomer.IsNothing())
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Customer was not found in our records. Make sure you correctly supplied the required fields.");
                }
            }

            return result;
        }

        public Customer GetCustomerBy(string email)
        {
            return _customerRepository.GetCustomerByEmail(email);
        }

        public Customer GetCustomer(int userId)
        {
            return _customerRepository.GetByUserId(userId);
        }

        public async Task<String> GetDragonPayStatus(string orderRef)
        {
            return await APIHandler.GetDragonPayStatus("FORESTLAKE", "t4u2ifVLSjvqp16", "113");
        }

        public async Task<CustomerCompleteInfoViewModel> GetCustomerCompleteInfo(int userId, string projectCode)
        {
            CustomerCompleteInfoViewModel result = new CustomerCompleteInfoViewModel();

            Customer model = GetCustomer(userId);

            if (model.IsSomething())
            {
                result = new CustomerCompleteInfoViewModel(model);
                String customerInfoURL = "api/Reference/GetPortalCustomerInfo";

                var prospectParam = new ProspectInfoParam()
                {
                    CivilStatusId = ParseIdUtility.Id(model.CivilStatusIdKey),
                    CivilStatusKey = ParseIdUtility.Key(model.CivilStatusIdKey),
                    PostalAddressTypeId = ParseIdUtility.Id(model.PostalAddressTypeIdKey),
                    PostalAddressTypeKey = ParseIdUtility.Key(model.PostalAddressTypeIdKey),
                    NationalityId = ParseIdUtility.Id(model.NationalityIdKey),
                    NationalityKey = ParseIdUtility.Key(model.NationalityIdKey),
                    ProjectCode = projectCode
                };

                if (model.ProvinceIdKey.IsSomething())
                {
                    prospectParam.ProvinceId = ParseIdUtility.Id(model.ProvinceIdKey);
                    prospectParam.ProvinceKey = ParseIdUtility.Key(model.ProvinceIdKey);
                }

                if (model.TownCityIdKey.IsSomething())
                {
                    prospectParam.TownCityId = ParseIdUtility.Id(model.TownCityIdKey);
                    prospectParam.TownCityKey = ParseIdUtility.Key(model.TownCityIdKey);
                }

                if (model.BarangayIdKey.IsSomething())
                {
                    prospectParam.BarangayId = ParseIdUtility.Id(model.BarangayIdKey);
                    prospectParam.BarangayKey = ParseIdUtility.Key(model.BarangayIdKey);
                }

                ProspectInfo resultData = await APIHandler.PostToPMS<ProspectInfo>(customerInfoURL, prospectParam);

                if (resultData.IsSomething())
                {
                    result.Province = resultData.Province;
                    result.TownCity = resultData.TownCity;
                    result.Barangay = resultData.Barangay;
                    result.Nationality = resultData.Nationality;
                    result.PostalAddressType = resultData.PostalAddressType;
                    result.CivilStatus = resultData.CivilStatus;

                    List<CountryList> countryList = new AdministrationController().GetCountryList();
                    result.Country = countryList.FirstOrDefault(t => t.Value == model.Country).Text;
                }

                return result;
            }
            return result;
        }

        public MessageResponse UpdateProfile([FromBody] Customer model)
        {
            if (model.MobileNumber.IsSomething())
            {
                model.MobileNumber = model.MobileNumber.Contains("+") ? model.MobileNumber.Replace("+", "") : model.MobileNumber;
                model.MobileNumber = model.MobileNumber.Trim();
            }

            if (model.ContactContactNumber.IsSomething())
            {
                model.ContactContactNumber = model.ContactContactNumber.Contains("+") ? model.ContactContactNumber.Replace("+", "") : model.ContactContactNumber;
                model.ContactContactNumber = model.ContactContactNumber.Trim();
            }

            MessageResponse result = new MessageResponse();

            if (_customerRepository.CheckIfEmailExists(model.EmailAddress, model.Id))
            {
                result.Messages.Add("Email Address already exist. Please choose other email address.");
            }
            if (_customerRepository.CheckIfMobileNoExists(model.MobileNumber, model.Id))
            {
                result.Messages.Add("Mobile Number already exist in our records.");
            }
            else
            {
                Customer customer = _customerRepository.GetById(model.Id);

                if (customer.IsSomething())
                {
                    String originalFname = customer.FirstName;
                    String originalLname = customer.LastName;
                    DateTime originalBdate = customer.Birthdate;
                    String originalMobileNo = customer.MobileNumber;

                    model.FirstName = model.FirstName.ToUpper();
                    model.MiddleName = model.MiddleName.ToUpper();
                    model.LastName = model.LastName.ToUpper();
                    model.Occupation = model.Occupation.ToUpper();

                    if (model.BillingInformationStreet.IsSomething())
                    {
                        model.BillingInformationStreet = model.BillingInformationStreet.ToUpper();
                    }
                    if (model.ContactFirstName.IsSomething())
                    {
                        model.ContactFirstName = model.ContactFirstName.ToUpper();
                    }
                    if (model.ContactMiddleName.IsSomething())
                    {
                        model.ContactMiddleName = model.ContactMiddleName.ToUpper();
                    }
                    if (model.ContactLastName.IsSomething())
                    {
                        model.ContactLastName = model.ContactLastName.ToUpper();
                    }
                    if (model.ContactRelation.IsSomething())
                    {
                        model.ContactRelation = model.ContactRelation.ToUpper();
                    }

                    customer.FirstName = model.FirstName;
                    customer.MiddleName = model.MiddleName;
                    customer.LastName = model.LastName;
                    customer.EmailAddress = model.EmailAddress;
                    customer.PlaceOfBirth = model.PlaceOfBirth;
                    customer.Birthdate = model.Birthdate;
                    customer.MobileNumber = model.MobileNumber;
                    customer.Gender = model.Gender;
                    customer.Occupation = model.Occupation;
                    customer.CivilStatusIdKey = model.CivilStatusIdKey;
                    customer.NationalityIdKey = model.NationalityIdKey;
                    customer.BarangayIdKey = model.BarangayIdKey;
                    customer.ProvinceIdKey = model.ProvinceIdKey;
                    customer.TownCityIdKey = model.TownCityIdKey;
                    customer.PostalAddressTypeIdKey = model.PostalAddressTypeIdKey;
                    customer.DistrictIdKey = model.DistrictIdKey;
                    customer.Street = model.Street;
                    customer.Country = model.Country;
                    customer.BillingInformationBarangayIdKey = model.BillingInformationBarangayIdKey;
                    customer.BillingInformationProvinceIdKey = model.BillingInformationProvinceIdKey;
                    customer.BillingInformationDistrictIdKey = model.BillingInformationDistrictIdKey;
                    customer.BillingInformationCountry = model.BillingInformationCountry;
                    customer.BillingInformationStreet = model.BillingInformationStreet;
                    customer.BillingInformationTownCityIdKey = model.BillingInformationTownCityIdKey;
                    customer.ContactFirstName = model.ContactFirstName;
                    customer.ContactMiddleName = model.ContactMiddleName;
                    customer.ContactLastName = model.ContactLastName;
                    customer.ContactRelation = model.ContactRelation;
                    customer.ContactDateOfBirth = model.ContactDateOfBirth;
                    customer.ContactContactNumber = model.ContactContactNumber;

                    result = _customerRepository.Update(customer);

                    //Update Customer Details from portal to PSCloud
                    //if (result.IsSuccessful)
                    //{
                    //    result.EmailAddress = customer.EmailAddress;

                    //    List<string> projectCodes = customer.User.ProjectCodes.Split(',').ToList();
                    //    if (projectCodes.Any())
                    //    {
                    //        foreach (var item in projectCodes)
                    //        {
                    //            ExistingCustomerViewModel pmsCustomer = await APIHandler.GetPMSItem<ExistingCustomerViewModel>(String.Format("api/Reference/GetProspectByName?email={0}&paNo={1}&projectCode={2}&firstName={3}&lastName={4}&birthdate={5}&mobileNo={6}", String.Empty, String.Empty, item, originalFname, originalLname, originalBdate, originalMobileNo));

                    //            if (pmsCustomer.IsSomething())
                    //            {
                    //                PMSProspectModel pMSProspect = new PMSProspectModel()
                    //                {
                    //                    Id = pmsCustomer.Id,
                    //                    FirstName = customer.FirstName,
                    //                    Surname = customer.LastName,
                    //                    DateOfBirth = customer.Birthdate,
                    //                    s
                    //                    CompositeKey = pmsCustomer.Key,
                    //                    EmailAddress = model.EmailAddress,
                    //                    MobileNumber = customer.MobileNumber,
                    //                    LastModifiedBy = WebAuthObject.AuthenticatedUser.UN,
                    //                    ProjectCode = item
                    //                };

                    //                await PSC_UpdateCustomerInfo(pMSProspect);
                    //            }
                    //        }
                    //    }
                    //}
                }
                else
                {
                    result.Messages.Add("User was not found in the database. Please re-login and try again.");
                }
            }




            return result;
        }

        public async Task<MessageResponse> ChangePassword([FromBody] ChangePasswordViewModel model)
        {
            MessageResponse result = new MessageResponse();

            try
            {
                Customer customer = _customerRepository.GetByUsername(WebAuthObject.AuthenticatedUser.UN);

                if (customer.IsSomething() && customer.User.IsSomething())
                {
                    if (customer.User.PasswordHash == Cryptography.GetMd5Hash(String.Concat(Cryptography.Encrypt(customer.User.Username, true), Cryptography.Encrypt(model.NewPassword, true))))
                    {
                        result.IsSuccessful = false;
                        result.Messages.Add("New password cannot be the same with the current password.");
                        return result;
                    }
                    else if (!model.IsFirstLogin && customer.User.PasswordHash != Cryptography.GetMd5Hash(String.Concat(Cryptography.Encrypt(customer.User.Username, true), Cryptography.Encrypt(model.CurrentPassword, true))))
                    {
                        result.IsSuccessful = false;
                        result.Messages.Add("Current password did not match with your password in the database.");
                        return result;
                    }

                    customer.User.PasswordHash = Cryptography.GetMd5Hash(String.Concat(Cryptography.Encrypt(customer.User.Username, true), Cryptography.Encrypt(model.NewPassword, true)));
                    customer.User.IsFirstLogIn = false;
                    result = _userRepository.Update(customer.User);

                    if (result.IsSuccessful)
                    {
                        result.Messages = new List<string>();
                        result.Messages.Add("Password was changed successfully. Please wait you will be redirected to the login page.");

                        if (customer.EmailAddress.IsSomething())
                        {
                            #region SEND EMAIL

                            String message = String.Format("<html><b>Hi {0},</b> <br/><br/> Your password has been changed, below is your new password. <br/> <br/> <b>New Pasword:</b> {1} </html>", String.Format("{0} {1} {2}", customer.FirstName, customer.MiddleName, customer.LastName), model.NewPassword);
                            String emailTo = customer.EmailAddress;
                            String emailSubject = "myForestLake Change Password";
                            List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();

                            EmailSender.SendMail(message, emailSubject, emailTo, attachments);

                            #endregion
                        }

                        if (customer.MobileNumber.IsSomething())
                        {
                            await SMSUtility.Send(new SMSParam()
                            {
                                TemplateCode = "SMS_TEMPLATE_CHANGE_PASSWORD",
                                Password = HttpUtility.UrlEncode(model.NewPassword),
                                MobileNumber = customer.MobileNumber,
                                //CustomerName = customer.FullName
                                CustomerName = customer.FirstName,
                                UserId = customer.UserId
                            });
                        }

                    }
                }
                else
                {
                    result.Messages.Add("User was not found in the database.");
                }
            }
            catch (Exception ex)
            {
                result.Messages.Add(ex.Message);
            }


            return result;
        }

        public async Task<CustomerProfileViewModel> GetCustomerProfile(int userId)
        {
            CustomerProfileViewModel result = null;

            Customer customer = _customerRepository.GetById(userId);

            if (customer.IsSomething())
            {
                //String provinceURL = "api/Reference/GetProvincesByProject?projectCode=BAC";
                //String townCityURL = "/api/Reference/GetTownOrCitiesByProject?projectCode=BAC";
                String provinceURL = "api/Reference/GetProvincesByProject";
                String townCityURL = "/api/Reference/GetTownOrCitiesByProject";
                String nationalityURL = "/api/Reference/GetNationalities";
                String statusURL = "/api/Reference/GetCivilStatuses";
                String genderURL = "/api/Reference/GetGenders";
                String postalAddressURL = "/api/Reference/GetPostalAddressTypes";


                result = new CustomerProfileViewModel(customer);
                result.Provinces = await APIHandler.GetPMSList<PMSProvince>(provinceURL);
                result.TownCities = await APIHandler.GetPMSList<PMSTownCity>(townCityURL);
                result.Nationalities = await APIHandler.GetPMSList<PMSNationality>(nationalityURL);
                result.CivilStatuses = await APIHandler.GetPMSList<PMSCivilStatus>(statusURL);
                result.Genders = await APIHandler.GetPMSList<PMSGender>(genderURL);
                result.PostalAddresses = await APIHandler.GetPMSList<PMSPostalAddress>(postalAddressURL);
                result.CountryLists = new AdministrationController().GetCountryList();
            }

            return result;
        }

        [HttpGet]
        public async Task<MessageResponse> ValidateUserForgotPassword(String mobileNo)
        {
            if (mobileNo.IsSomething())
            {
                mobileNo = mobileNo.Contains("+") ? mobileNo.Replace("+", "") : mobileNo;
                mobileNo = mobileNo.Trim();
            }

            MessageResponse result = new MessageResponse();

            Customer customer = _customerRepository.GetByMobileNumber(mobileNo);

            if (customer.IsSomething() && customer.User.IsSomething())
            {
                result.IsSuccessful = true;
                await GenerateOTP(mobileNo);
                result.Messages = new List<string>();
            }
            else
            {
                result.IsSuccessful = false;
                result.Messages.Add("User was not found in our records");
            }

            return result;
        }

        public async Task<MessageResponse> ForgotPassword([FromBody] ForgotPasswordViewModel model)
        {
            MessageResponse result = new MessageResponse();
            try
            {
                if (model.MobileNo.IsSomething())
                {
                    model.MobileNo = model.MobileNo.Contains("+") ? model.MobileNo.Replace("+", "") : model.MobileNo;
                    model.MobileNo = model.MobileNo.Trim();
                }

                if (model.OTP.IsSomething())
                {
                    Boolean isValid = true;

                    if (model.MobileNo.IsNothing())
                    {
                        isValid = false;
                        result.Messages.Add("Mobile Number is required.");
                    }

                    isValid = await IsOTPValid(model.MobileNo, model.OTP);

                    if (isValid)
                    {
                        Customer customer = _customerRepository.GetByMobileNumber(model.MobileNo);
                        if (customer.IsSomething() && customer.User.IsSomething())
                        {
                            String password = HashUtility.GenerateHash();
                            User user = customer.User;

                            user.PasswordHash = Cryptography.GetMd5Hash(String.Concat(Cryptography.Encrypt(user.Username, true), Cryptography.Encrypt(password, true)));
                            result = _userRepository.Update(user);

                            if (result.IsSuccessful)
                            {
                                result.Messages = new List<string>();
                                result.Messages.Add("Your new password was sent to your mobile number. Kindly use the credentials in your next login.");

                                await SMSUtility.Send(new SMSParam()
                                {
                                    TemplateCode = "SMS_TEMPLATE_RESET_PASSWORD",
                                    Username = user.Username,
                                    Password = HttpUtility.UrlEncode(password),
                                    MobileNumber = customer.MobileNumber,
                                    CustomerName = customer.FirstName
                                });
                            }

                        }
                    }

                }
                else
                {
                    Customer customer = _customerRepository.GetCustomerByEmail(model.EmailAddress);

                    if (customer.IsSomething())
                    {
                        result.Messages = new List<string>();
                        result.Messages.Add("An email has been sent to the supplied email address. Follow the instruction in the email to reset your password.");

                        #region SEND EMAIL

                        String message = String.Format("<html><b>Hi {0},</b> <br/><br/> We received a request to reset your password for your myForestLake account. <br/> <br/> Simply click on the link to set a new password. <br/> <br/> <a href='{1}'>CLICK HERE TO RESET PASSWORD</a>  </html>", String.Format("{0} {1} {2}", customer.FirstName, customer.MiddleName, customer.LastName), Url.Link("Default", new { Controller = "Public", Action = "ResetPassword", id = customer.UserId, email = customer.EmailAddress }));
                        String emailTo = customer.EmailAddress;
                        String emailSubject = "myForestLake Forgot Password";
                        List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();

                        EmailSender.SendMail(message, emailSubject, emailTo, attachments);
                        #endregion
                        result.IsSuccessful = true;
                    }
                    else
                    {
                        result.Messages.Add("Email address was not found in our records.");
                    }
                }
            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                LogUtility.WriteLog(LogUtility.Types.Exception, "Forgot Password", ex.Message);
                result.Messages.Add("Something went wrong with forgot password. Please contact our support.");
            }


            return result;
        }
        private string GenerateRandomOTP(int iOTPLength, string[] saAllowedCharacters)
        {
            string sOTP = String.Empty;
            string sTempChars = String.Empty;
            Random rand = new Random();

            for (int i = 0; i < iOTPLength; i++)
            {
                int p = rand.Next(0, saAllowedCharacters.Length);
                sTempChars = saAllowedCharacters[rand.Next(0, saAllowedCharacters.Length)];
                sOTP += sTempChars;
            }
            return sOTP;
        }

        [HttpGet]
        public async Task<OTPResponse> GenerateEmailOTP(string mobileNo, string emailAddress, string paNo, string projectCode, string firstName, string lastName, DateTime birthDate)
        {
            string getProspectURL = "api/Reference/GetProspectByName?email=&paNo=" + paNo + "&projectCode=" + projectCode + "&firstName=" + firstName + "&lastName=" + lastName + "&birthdate=" + birthDate + "&mobileNo=" + mobileNo.Trim() + "";
            ExistingCustomerViewModel pmsCustomer = await APIHandler.GetPMSItem<ExistingCustomerViewModel>(getProspectURL);
            string[] saAllowedCharacters = { "1", "2", "3", "4", "5", "6", "7", "8", "9", "0" };
            string emailOTP = GenerateRandomOTP(6, saAllowedCharacters);

            if (mobileNo.IsSomething())
            {
                mobileNo = mobileNo.Contains("+") ? mobileNo.Replace("+", "") : mobileNo;
                mobileNo = mobileNo.Trim();
            }

            OTPResponse response = await APIHandler.GenerateOTP(mobileNo);

            if (response.IsSomething())
            {
                string otpEmailAddress = "";
                if (pmsCustomer.IsSomething())
                {
                    otpEmailAddress = pmsCustomer.EmailAddress;
                }
                else
                {
                    otpEmailAddress = emailAddress;
                }

                if (otpEmailAddress.IsSomething())
                {
                    String message = String.Format("<html><body><h3>Your one time password is: " + emailOTP + "</h3></body></html>");
                    String emailTo = otpEmailAddress;
                    String emailSubject = "MyForestLake Customer Portal Notification";

                    List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();

                    if (emailTo.IsSomething())
                    {
                        await EmailSender.SendMailAsync(message, emailSubject, emailTo, attachments);
                    }
                }

                OTP model = new OTP()
                {
                    ContactNo = mobileNo,
                    StatusCode = response.StatusCode,
                    SessionId = response.SessionId,
                    EmailOTPCode = emailOTP
                };

                _oTPRepository.Create(model);
            }

            return response;

        }

        [HttpGet]
        public async Task<OTPResponse> GenerateOTP(string mobileNo)
        {
            if (mobileNo.IsSomething())
            {
                mobileNo = mobileNo.Contains("+") ? mobileNo.Replace("+", "") : mobileNo;
                mobileNo = mobileNo.Trim();
            }
            OTPResponse response = await APIHandler.GenerateOTP(mobileNo);

            if (response.IsSomething())
            {
                OTP model = new OTP()
                {
                    ContactNo = mobileNo,
                    StatusCode = response.StatusCode,
                    SessionId = response.SessionId
                };

                _oTPRepository.Create(model);
            }

            return response;

        }

        [HttpGet]
        public async Task<OTPResponse> CheckIfOTPIsMatched(string mobileNo, string otpInput)
        {
            OTPResponse result = new OTPResponse();

            OTP otp = _oTPRepository.GetOTPBy(mobileNo);

            if (otp.IsSomething())
            {
                OTPResponse oTPResponse = await APIHandler.ChallengeOTP(otp.SessionId, otpInput);

                if (oTPResponse.IsSomething())
                {
                    result = oTPResponse;
                    otp.TokenStatus = oTPResponse.TokenStatus;
                    _oTPRepository.Update(otp);
                }
            }


            return result;
        }

        #endregion

        #region Interment Appointment

        [HttpGet]
        public Boolean IsIntermentTimeSlotAvailable(String projectCode, DateTime intermentDate, String timeSlotId)
        {
            Boolean result = false;

            IntermentAppointment IsTimeSlotAvailable = _intermentAppointmentRepository.GetByProjectDateTimeSlot(projectCode, intermentDate, timeSlotId);

            if (IsTimeSlotAvailable != null)
            {
                result = false;
            }
            else
            {
                result= true;
            }

            return result;
        }
        [HttpGet]
        public List<IntermentAppointment> GetAppointmentByProjectCode(String projectCode)
        {
            List<IntermentAppointment> result = _intermentAppointmentRepository.GetAppointmentByProjectCode(projectCode).ToList();

            return result = result.OrderBy(x => x.DateOfAppointment).ToList();
        }

        [HttpGet]
        public List<IntermentAppointment> GetAppointmentByProjectCodeCustomer(String projectCode)
        {
            List<IntermentAppointment> result = _intermentAppointmentRepository.GetAppointmentByProjectCodeCustomer(projectCode).ToList();

            return result = result.OrderBy(x => x.DateOfAppointment).ToList();
        }

        [HttpGet]
        public List<IntermentAppointment> GetAppointmentByProjectCodeMonth(String projectCode, DateTime currentMonth)
        {
            List<IntermentAppointment> result = _intermentAppointmentRepository.GetAppointmentByProjectCodeMonth(projectCode, currentMonth).ToList();

            return result = result.OrderBy(x => x.DateOfAppointment).ToList();
        }

        [HttpGet]
        public List<IntermentTimeSlotModel> GetIntermentTimeSlot(String projectCode, DateTime selectedDate)
        {
            List<IntermentTimeSlotModel> result = new List<IntermentTimeSlotModel>();

            List<Reference> intermentScheduleList = _referenceRepository.GetIntermentStartTimeSlot(projectCode).ToList();
            List<Reference> intermentEndScheduleList = _referenceRepository.GetIntermentEndTimeSlot(projectCode).ToList();

            int index = 0;

            foreach (var item in intermentScheduleList)
            {
                result.Insert(Int32.Parse(item.Code[item.Code.Length - 1].ToString()) - 1, new IntermentTimeSlotModel { StartTime = item.Name, Order = item.Code[item.Code.Length - 1].ToString() });
            }

            int index2 = 0;

            foreach (var item in intermentEndScheduleList)
            {
                index2 = Int32.Parse(item.Code[item.Code.Length - 1].ToString()) - 1;
                result[index2].EndTime = item.Name;
            }

            List<IntermentAppointment> intermentAppointments = _intermentAppointmentRepository.CheckTimeSlotAvailability(projectCode, selectedDate).ToList();

            foreach (var appointment in intermentAppointments)
            {
                var timeSlotId = appointment.TimeSlotId;

                foreach (var item in result)
                {
                    if (item.Order == timeSlotId)
                    {
                        item.IsAvailable = true;
                    }
                }

            }

            return result = result.OrderBy(x => x.Order).ToList();
        }


        [HttpGet]
        public IntermentRequirements GetIntermentRequirementById(int id)
        {
            IntermentRequirements result = new IntermentRequirements();

            result = _intermentRequirementsRepository.GetById(id);

            return result;
        }
        public async Task<MessageResponse> UploadIntermentRequirement()
        {
            MessageResponse result = new MessageResponse();
            try
            {
                var request = HttpContext.Current.Request;
                IntermentRequirementsViewModel requirement = JsonConvert.DeserializeObject<IntermentRequirementsViewModel>(request["intermentRequirement"]);

                //Upload Requirements
                HttpPostedFile file = request.Files[0];
                String message = String.Empty;
                String requirementFileName = String.Concat(requirement.Requirements,"_", requirement.IntermentAppointmentDetailsId, Path.GetExtension(file.FileName));
                String requirementPath = System.Web.Hosting.HostingEnvironment.MapPath("~/FileStash/IntermentRequirements/");
                result.IsSuccessful = SaveFileToPath(file, requirementFileName, requirementPath, out message);

                if (result.IsSuccessful)
                {
                    IntermentRequirements req = _intermentRequirementsRepository.GetById(requirement.Id);
                    req.Status = "Submitted";
                    req.StatusCode = "INTERMENT_REQUIREMENT_STATUS_SUBMITTED";
                    req.SubmissionDate = DateTime.Now;
                    req.FilePath = "../../FileStash/IntermentRequirements/" + requirementFileName;
                    req.Remarks = "File submitted on " + DateTime.Now.ToString("MMMM dd, yyyy HH:mm");
                    _intermentRequirementsRepository.Update(req);
                }
            }
            catch (Exception ex) {
                result.IsSuccessful = false;
                result.Messages.Add(ex.Message);
            }

            return result;
        }
        public async Task<MessageResponse> UploadIntermentRequirementRepresentative()
        {
            MessageResponse result = new MessageResponse();
            try
            {
                var request = HttpContext.Current.Request;
                IntermentRequirementsViewModel requirement = JsonConvert.DeserializeObject<IntermentRequirementsViewModel>(request["intermentRequirement"]);

                //Upload Requirements
                HttpPostedFile file = request.Files[0];
                String message = String.Empty;
                String requirementFileName = String.Concat(requirement.Requirements,"_", WebAuthObject.AuthenticatedUser.UN, Path.GetExtension(file.FileName));
                String requirementPath = System.Web.Hosting.HostingEnvironment.MapPath("~/FileStash/RepresentativeIntermentRequirements/");
                result.IsSuccessful = SaveFileToPath(file, requirementFileName, requirementPath, out message);

                if (result.IsSuccessful)
                {
                    IntermentRequirements req = _intermentRequirementsRepository.GetById(requirement.Id);
                    req.Status = "Submitted";
                    req.StatusCode = "INTERMENT_REQUIREMENT_STATUS_SUBMITTED";
                    req.SubmissionDate = DateTime.Now;
                    req.FilePath = "../../FileStash/RepresentativeIntermentRequirements/" + requirementFileName;
                    req.Remarks = "File submitted on " + DateTime.Now.ToString("MMMM dd, yyyy HH:mm");
                    _intermentRequirementsRepository.Update(req);
                }
            }
            catch (Exception ex) {
                result.IsSuccessful = false;
                result.Messages.Add(ex.Message);
            }

            return result;
        }
        public async Task<PaymentResponse> CreateIntermentAppointmentNew()
        {
            PaymentResponse result = new PaymentResponse();
            try
            {
                //Get Data From Form Data
                var request = HttpContext.Current.Request;
                IntermentAppointmentViewModel intermentAppointmentVM = JsonConvert.DeserializeObject<IntermentAppointmentViewModel>(request["intermentData"]);
                List<IntermentFeeViewModel> intermentFeesVM = JsonConvert.DeserializeObject<List<IntermentFeeViewModel>>(request["intermentFees"]);

                IntermentAppointmentDetailsViewModel intermentDetailsVM = JsonConvert.DeserializeObject<IntermentAppointmentDetailsViewModel>(request["intermentDetails"]);
                IntermentAppointmentDetails intermentDetails = new IntermentAppointmentDetails(intermentDetailsVM);
                IntermentAppointmentDetails intermentDetails2 = new IntermentAppointmentDetails();
                IntermentAppointmentDetails intermentDetails3 = new IntermentAppointmentDetails();


                bool IsAvailable = IsIntermentTimeSlotAvailable(intermentAppointmentVM.ProjectCode, intermentAppointmentVM.DateOfInterment, intermentAppointmentVM.TimeSlotId);

                if (IsAvailable)
                {
                    if (intermentAppointmentVM.HasSecondDeceased)
                    {
                        IntermentAppointmentDetailsViewModel intermentDetails2VM = JsonConvert.DeserializeObject<IntermentAppointmentDetailsViewModel>(request["intermentDetails2"]);
                        intermentDetails2 = new IntermentAppointmentDetails(intermentDetails2VM);
                    }
                    if (intermentAppointmentVM.HasThirdDeceased)
                    {
                        IntermentAppointmentDetailsViewModel intermentDetails3VM = JsonConvert.DeserializeObject<IntermentAppointmentDetailsViewModel>(request["intermentDetails3"]);
                        intermentDetails3 = new IntermentAppointmentDetails(intermentDetails3VM);
                    }

                    // Add Fees
                    intermentAppointmentVM.IntermentFees = intermentFeesVM.Select(t => new IntermentFee(t)).ToList();
                    foreach (var fees in intermentAppointmentVM.IntermentFees)
                    {
                        fees.TypeOfFees = "INITIAL";
                    }
                    

                    IntermentAppointment model = new IntermentAppointment(intermentAppointmentVM);

                    Boolean hasPendingAppointment = _intermentAppointmentRepository.CheckPendingAppointmentBy(model.PANo);
                    if (!hasPendingAppointment)
                    {
                        model.ReferenceNo = _appConfigRepository.GetSeriesBy("APPOINTMENT_REFERENCE_CODE");
                        model.CreatedBy = WebAuthObject.AuthenticatedUser.UN;
                        model.UserId = WebAuthObject.AuthenticatedUser.UI;
                        model.IntermentId = Guid.NewGuid().ToString();
                        model.IntermentKey = DateTime.Now.ToString("yyyyMMdd");
                        model.MarbleLettering = "TimesNewRoman";
                        model.MarbleColor = "White";
                        model.IntermentOrderType = "PreNeed";
                        model.Remarks = "";
                        model.AboveGround = false;
                        model.TemporaryInterment = false;
                        model.IntermentRemarks = "";
                        model.MessageOnHeadStone = "";
                        model.IsSeniorCitizen = false;
                        model.SeniorCitizenIdNumber = "";
                        model.Representative = "";
                        model.RepRelationToOwner = "";
                        model.RepMobileNumber = "";
                        model.StatusId = _referenceRepository.GetByReferenceCode("INTERMENT_STATUS_PENDING").Id;
                        model.DiscountImageName = "TEST";
                        model.DatePosted = DateTime.Parse("01/01/1900");
                        model.DateOfBirth = DateTime.Parse("01/01/1900");
                        model.DateOfDeath = DateTime.Parse("01/01/1900");

                        //Check if online or office payment
                        if (intermentAppointmentVM.IsOnlinePayment)
                        {
                            model.PaymentType = _referenceRepository.GetByReferenceCode("INTERMENT_PAYMENT_OPTION_ONLINE").Id.ToString();
                        }
                        else
                        {
                            model.PaymentType = _referenceRepository.GetByReferenceCode("INTERMENT_PAYMENT_OPTION_OFFICE").Id.ToString();
                        }

                        // Serialize the model to a JSON string
                        string jsonString = JsonConvert.SerializeObject(model, Formatting.Indented);

                        // Output the JSON string to the console
                        Console.WriteLine(jsonString);

                        // Add Interment Appointment
                        MessageResponse savingResponse = _intermentAppointmentRepository.Create(model);
                        var intermentID = savingResponse.Id;
                        result.IsSuccessful = savingResponse.IsSuccessful;
                        result.Messages = savingResponse.Messages;

                        if (result.IsSuccessful)
                        {
                            decimal amountPaying = model.IsPartialPayment ? model.PartialPaymentAmount : model.AmountToBePaid;

                            //Create payment transaction
                            PaymentTransaction officePaymentTransaction = new PaymentTransaction()
                            {
                                MerchantId = "OFFICE",
                                OrderRef = model.ReferenceNo,
                                Amount = amountPaying,
                                ProjectCode = model.ProjectCode,
                                CurrCode = "PHP",
                                LotDescription = model.LotDescription,
                            };

                            officePaymentTransaction.PaymentFromId = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_INTERMENT_APPOINTMENT").Id;
                            officePaymentTransaction.PaymentOptionId = _referenceRepository.GetByReferenceCode("PAYMENT_OPTIONS_OFFICE").Id;
                            MessageResponse officePaymentTransactionResponse = CreatePaymentTransaction(officePaymentTransaction);

                            //Update Interment's Payment Transaction ID
                            IntermentAppointment recentAppointment = _intermentAppointmentRepository.GetById(intermentID);
                            recentAppointment.PaymentTransactionId = officePaymentTransactionResponse.Id;
                            _intermentAppointmentRepository.Update(recentAppointment);

                            // Add Interment Details
                            intermentDetails.IntermentAppointmentId = intermentID;
                            MessageResponse savingDetailsResponse = _intermentAppointmentDetailsRepository.Create(intermentDetails);
                            result.IsSuccessful = savingDetailsResponse.IsSuccessful;
                            result.Messages = savingDetailsResponse.Messages;

                            // Insert Requirements on Interment Requirements Table
                            List<Reference> intermentRequirementsList = GetReferenceByReferenceType("INTERMENT_REQUIREMENT");
                            List<Reference> intermentRequirementsTrueCopyList = GetReferenceByReferenceType("INTERMENT_REQUIREMENT_TRUE_COPY");
                            IntermentRequirements intermentRequirements = new IntermentRequirements();

                            // Digital Requirements 
                            foreach (var item in intermentRequirementsList)
                            {
                                intermentRequirements.IntermentAppointmentId = intermentID;
                                intermentRequirements.IntermentAppointmentDetailsId = savingDetailsResponse.Id;
                                intermentRequirements.Requirements = item.Code;
                                intermentRequirements.RequirementsName = item.Name;
                                intermentRequirements.StatusCode = "INTERMENT_REQUIREMENT_STATUS_PENDING";
                                intermentRequirements.Status = "Pending";
                                intermentRequirements.SubmissionDate = DateTime.Parse("01/01/1900");
                                intermentRequirements.IsDeleted = false;
                                intermentRequirements.FilePath = "";
                                intermentRequirements.Remarks = "No file submitted.";
                                _intermentRequirementsRepository.Create(intermentRequirements);
                            }
                            // True Copy Requirements
                            foreach (var item in intermentRequirementsTrueCopyList)
                            {
                                intermentRequirements.IntermentAppointmentId = intermentID;
                                intermentRequirements.IntermentAppointmentDetailsId = savingDetailsResponse.Id;
                                intermentRequirements.Requirements = item.Code;
                                intermentRequirements.RequirementsName = item.Name;
                                intermentRequirements.StatusCode = "INTERMENT_REQUIREMENT_STATUS_PENDING";
                                intermentRequirements.Status = "Pending";
                                intermentRequirements.SubmissionDate = DateTime.Parse("01/01/1900");
                                intermentRequirements.IsDeleted = false;
                                intermentRequirements.FilePath = "";
                                intermentRequirements.Remarks = "No file submitted. (This requirement needs to be submitted as a true copy to the office)";
                                _intermentRequirementsRepository.Create(intermentRequirements);
                            }

                            if (intermentAppointmentVM.HasSecondDeceased)
                            {
                                intermentDetails2.IntermentAppointmentId = intermentID;
                                MessageResponse savingDetails2Response = _intermentAppointmentDetailsRepository.Create(intermentDetails2);
                                result.IsSuccessful = savingDetails2Response.IsSuccessful;
                                result.Messages = savingDetails2Response.Messages;

                                // Digital Requirements 
                                foreach (var item in intermentRequirementsList)
                                {
                                    intermentRequirements.IntermentAppointmentId = intermentID;
                                    intermentRequirements.IntermentAppointmentDetailsId = savingDetails2Response.Id;
                                    intermentRequirements.Requirements = item.Code;
                                    intermentRequirements.RequirementsName = item.Name;
                                    intermentRequirements.StatusCode = "INTERMENT_REQUIREMENT_STATUS_PENDING";
                                    intermentRequirements.Status = "Pending";
                                    intermentRequirements.SubmissionDate = DateTime.Parse("01/01/1900");
                                    intermentRequirements.IsDeleted = false;
                                    intermentRequirements.FilePath = "";
                                    intermentRequirements.Remarks = "No file submitted.";
                                    _intermentRequirementsRepository.Create(intermentRequirements);
                                }
                                // True Copy Requirements
                                foreach (var item in intermentRequirementsTrueCopyList)
                                {
                                    intermentRequirements.IntermentAppointmentId = intermentID;
                                    intermentRequirements.IntermentAppointmentDetailsId = savingDetails2Response.Id;
                                    intermentRequirements.Requirements = item.Code;
                                    intermentRequirements.RequirementsName = item.Name;
                                    intermentRequirements.StatusCode = "INTERMENT_REQUIREMENT_STATUS_PENDING";
                                    intermentRequirements.Status = "Pending";
                                    intermentRequirements.SubmissionDate = DateTime.Parse("01/01/1900");
                                    intermentRequirements.IsDeleted = false;
                                    intermentRequirements.FilePath = "";
                                    intermentRequirements.Remarks = "No file submitted. (This requirement needs to be submitted as a true copy to the office)";
                                    _intermentRequirementsRepository.Create(intermentRequirements);
                                }
                            }

                            if (intermentAppointmentVM.HasThirdDeceased)
                            {
                                intermentDetails3.IntermentAppointmentId = intermentID;
                                MessageResponse savingDetails3Response = _intermentAppointmentDetailsRepository.Create(intermentDetails3);
                                result.IsSuccessful = savingDetails3Response.IsSuccessful;
                                result.Messages = savingDetails3Response.Messages;

                                // Digital Requirements 
                                foreach (var item in intermentRequirementsList)
                                {
                                    intermentRequirements.IntermentAppointmentId = intermentID;
                                    intermentRequirements.IntermentAppointmentDetailsId = savingDetails3Response.Id;
                                    intermentRequirements.Requirements = item.Code;
                                    intermentRequirements.RequirementsName = item.Name;
                                    intermentRequirements.StatusCode = "INTERMENT_REQUIREMENT_STATUS_PENDING";
                                    intermentRequirements.Status = "Pending";
                                    intermentRequirements.SubmissionDate = DateTime.Parse("01/01/1900");
                                    intermentRequirements.IsDeleted = false;
                                    intermentRequirements.FilePath = "";
                                    intermentRequirements.Remarks = "No file submitted.";
                                    _intermentRequirementsRepository.Create(intermentRequirements);
                                }
                                // True Copy Requirements
                                foreach (var item in intermentRequirementsTrueCopyList)
                                {
                                    intermentRequirements.IntermentAppointmentId = intermentID;
                                    intermentRequirements.IntermentAppointmentDetailsId = savingDetails3Response.Id;
                                    intermentRequirements.Requirements = item.Code;
                                    intermentRequirements.RequirementsName = item.Name;
                                    intermentRequirements.StatusCode = "INTERMENT_REQUIREMENT_STATUS_PENDING";
                                    intermentRequirements.Status = "Pending";
                                    intermentRequirements.SubmissionDate = DateTime.Parse("01/01/1900");
                                    intermentRequirements.IsDeleted = false;
                                    intermentRequirements.FilePath = "";
                                    intermentRequirements.Remarks = "No file submitted. (This requirement needs to be submitted as a true copy to the office)";
                                    _intermentRequirementsRepository.Create(intermentRequirements);
                                }
                            }

                            //Send notification to customer email
                            String message = String.Format("<html>Hi <b>{0} {1} {2}</b>, <br/><br/> Your interment schedule has been successfully submitted. Please wait for further instructions from the office.</html>", WebAuthObject.AuthenticatedUser.CFN, WebAuthObject.AuthenticatedUser.CMN, WebAuthObject.AuthenticatedUser.CLN);
                            String emailTo = "mdvillaluz@forestlakeparks.com";
                            String emailSubject = "MyForestLake Customer Portal Notification";
                            List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();

                            EmailSender.SendMail(message, emailSubject, emailTo, attachments);


                            //Send Live Notifications To All
                            //var hubContext = GlobalHost.ConnectionManager.GetHubContext<NotificationHub>();
                            //string notificationMessage = "A new customer has booked an interment with IO#: " + model.ReferenceNo;
                            //hubContext.Clients.All.receiveNotification(true, notificationMessage);


                            //Send Live Notifications To Group
                            var context = GlobalHost.ConnectionManager.GetHubContext<IntermentBookingHub>();
                            string notificationMessage = "A new customer has booked an interment with IO#: " + model.ReferenceNo;
                            string intermentAdmin = "intermentAdmin";
                            context.Clients.Group(intermentAdmin).ReceiveNotification(intermentAdmin, true, notificationMessage);
                        }

                    }
                    else
                    {
                        result.IsSuccessful = false;
                        result.Messages.Add("You already have a pending appointment with this contract. Please finish the pending appointment first, before proceeding to another.");
                    }
                }
                else
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("The time slot you have selected has been booked by another client recently. Please choose another time slot.");
                }
            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                result.Messages.Add(ex.Message);
            }


            return result;
        }

        public async Task<PaymentResponse> CreateIntermentAppointment()
        {
            PaymentResponse result = new PaymentResponse();

            try
            {
                var request = HttpContext.Current.Request;
                String imageFileName = String.Empty;
                if (request.Files.Count > 0)
                {
                    HttpPostedFile file = request.Files[0];
                    String message = String.Empty;
                    imageFileName = String.Concat(Guid.NewGuid().ToString(), "_", DateTime.Now.ToString("yyyyMMdd"));
                    String path = System.Web.Hosting.HostingEnvironment.MapPath("~/FileStash");

                    result.IsSuccessful = SaveImageToPath(file, imageFileName, path, out message);

                    if (!result.IsSuccessful)
                    {
                        result.Messages.Add(message);
                        return result;
                    }
                }

                IntermentAppointmentViewModel intermentAppointmentVM = JsonConvert.DeserializeObject<IntermentAppointmentViewModel>(request["intermentData"]);
                IntermentAppointmentDetailsViewModel intermentDetails = JsonConvert.DeserializeObject<IntermentAppointmentDetailsViewModel>(request["intermentDetails"]);
                IntermentAppointmentDetailsViewModel intermentDetails2 = JsonConvert.DeserializeObject<IntermentAppointmentDetailsViewModel>(request["intermentDetails2"]);
                IntermentAppointmentDetailsViewModel intermentDetails3 = JsonConvert.DeserializeObject<IntermentAppointmentDetailsViewModel>(request["intermentDetails3"]);
                List<IntermentFeeViewModel> intermentFeesVM = JsonConvert.DeserializeObject<List<IntermentFeeViewModel>>(request["intermentFees"]);
                IntermentAppointment model = new IntermentAppointment(intermentAppointmentVM);


                if (!_intermentAppointmentRepository.CheckDateAndTimeAvailable(model.DateOfAppointment, model.TimeOfAppointment))
                {
                    Boolean hasPendingAppointment = _intermentAppointmentRepository.CheckPendingAppointmentBy(model.PANo);

                    if (!hasPendingAppointment)
                    {
                        model.IntermentFees = intermentFeesVM.Select(t => new IntermentFee(t)).ToList();
                        model.DiscountImageName = imageFileName;
                        model.ReferenceNo = _appConfigRepository.GetSeriesBy("APPOINTMENT_REFERENCE_CODE");
                        model.CreatedBy = WebAuthObject.AuthenticatedUser.UN;
                        model.UserId = WebAuthObject.AuthenticatedUser.UI;

                        if (imageFileName.IsSomething() && request.Files.Count > 0)
                        {
                            AppConfig configDiscount = _appConfigRepository.GetCode("DISCOUNT_PWD_SC");
                            model.DiscountPercentage = configDiscount.IsSomething() ? 0 : configDiscount.Value.AsDecimal();
                        }

                        if (intermentAppointmentVM.IsOnlinePayment)
                        {
                            model.StatusId = _referenceRepository.GetByReferenceCode("INTERMENT_STATUS_FOR_PAYMENT_CONFIRMATION").Id;
                        }
                        else
                        {
                            model.StatusId = _referenceRepository.GetByReferenceCode("INTERMENT_STATUS_OFFICE_PAYMENT").Id;
                        }

                        MessageResponse savingResponse = _intermentAppointmentRepository.Create(model);
                        result.IsSuccessful = savingResponse.IsSuccessful;
                        result.Messages = savingResponse.Messages;

                        result.Code = model.ReferenceNo;

                        if (result.IsSuccessful)
                        {
                            Customer customer = _customerRepository.GetCustomerByEmail(WebAuthObject.AuthenticatedUser.UN);
                            if (customer.IsSomething() && !intermentAppointmentVM.IsOnlinePayment)
                            {
                                #region Send Email Attachments

                                List<AppConfig> emailConfigs = _appConfigRepository.GetEmailConfigs().ToList();
                                String emailServer = emailConfigs.FirstOrDefault(t => t.Code == "EMAIL_CONFIG_SERVER").Value;
                                String emailPort = emailConfigs.FirstOrDefault(t => t.Code == "EMAIL_CONFIG_PORT").Value;
                                String emailUser = emailConfigs.FirstOrDefault(t => t.Code == "EMAIL_CONFIG_USERNAME").Value;
                                String emailPass = emailConfigs.FirstOrDefault(t => t.Code == "EMAIL_CONFIG_PASSWORD").Value;
                                String emailFrom = emailConfigs.FirstOrDefault(t => t.Code == "EMAIL_CONFIG_EMAILFROM").Value;

                                String server = emailServer;
                                int port = emailPort.AsInt32();
                                Boolean requiresAuthentication = true;
                                String emailUsername = emailUser;
                                String emailPassword = emailPass;
                                Boolean useSSL = true;

                                EmailConfiguration emailConfig = new EmailConfiguration(server, port, requiresAuthentication, emailUsername, emailPassword, useSSL);
                                String message = String.Format("<html><b>Hi {0},</b> <br/><br/> Your interment appointment was successfuly scheduled. <br/><br/> Kindly print the attached file and bring it on the said appointment date. </html>", String.Format("{0}, {1} {2}", customer.LastName, customer.FirstName, customer.MiddleName));

                                EmailParam emailParam = new EmailParam()
                                {
                                    EmailTo = customer.EmailAddress,
                                    EmailFrom = emailFrom,
                                    IsHtml = true,
                                    Message = message,
                                    Subject = "Interment Appointment",
                                    Attachments = new List<EmailAttachmentViewModel>()
                                };

                                IntermentAppointment appointmentDetail = _intermentAppointmentRepository.GetById(result.Id);

                                if (appointmentDetail.IsSomething())
                                {
                                    EmailAttachmentViewModel attachment = new EmailAttachmentViewModel();

                                    using (MemoryStream casketStream = new MemoryStream(), detailStream = new MemoryStream())
                                    {
                                        String casketForm = SetCasketForm(appointmentDetail);
                                        String intermentDetailForm = SetAppointmentDetailForm(appointmentDetail);

                                        SetPDFAsEmailAttachment(casketForm, "Casket Measurement Form.pdf", casketStream, out attachment);

                                        emailParam.Attachments.Add(attachment);

                                        SetPDFAsEmailAttachment(intermentDetailForm, "Interment Appointment Details.pdf", detailStream, out attachment);

                                        emailParam.Attachments.Add(attachment);

                                        await EmailUtility.SendEmailAsync(emailConfig, emailParam);

                                    }

                                }





                                #endregion
                            }

                            if (intermentAppointmentVM.IsOnlinePayment)
                            {
                                String path = HttpContext.Current.Request.Url.GetLeftPart(UriPartial.Authority);
                                SHAPaydollarSecure sha1 = new SHAPaydollarSecure();

                                PaymentTransaction paymentTransaction = new PaymentTransaction()
                                {
                                    MerchantId = "18071858",
                                    OrderRef = model.ReferenceNo,
                                    Amount = (model.Balance + model.IntermentFees.Sum(t => t.Amount)) - (model.IntermentFees.FirstOrDefault().Amount * (model.DiscountPercentage / 100)),
                                    CurrCode = "608",
                                    MPSMode = "NIL",
                                    PayType = "N",
                                    Language = "E",
                                    PayMethod = "CC",
                                    PurchaseAgreementNumber = intermentAppointmentVM.PANo
                                };

                                paymentTransaction.SecureHash = sha1.generatePaymentSecureHash(paymentTransaction.MerchantId, paymentTransaction.OrderRef, paymentTransaction.CurrCode, paymentTransaction.Amount.ToString(), paymentTransaction.PayType, "ZCEqLB5QhmFADwx2pERKEUAr2t7UPbrA");
                                paymentTransaction.PaymentFromId = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_INTERMENT_APPOINTMENT").Id;

                                MessageResponse paymentTransactionResponse = CreatePaymentTransaction(paymentTransaction);
                                result.IsSuccessful = paymentTransactionResponse.IsSuccessful;
                                if (paymentTransactionResponse.IsSuccessful)
                                {
                                    result.MerchantId = paymentTransaction.MerchantId;
                                    result.OrderRef = paymentTransaction.OrderRef;
                                    result.Amount = paymentTransaction.Amount;
                                    result.CurrCode = paymentTransaction.CurrCode;
                                    result.MPSMode = paymentTransaction.MPSMode;
                                    result.PayType = paymentTransaction.PayType;
                                    result.Language = paymentTransaction.Language;
                                    result.PayMethod = paymentTransaction.PayMethod;
                                    result.SecureHash = paymentTransaction.SecureHash;
                                    result.SuccessURL = String.Format("{0}/Payment/IntermentAppointmentSuccess", path);
                                    result.CancelURL = String.Format("{0}/Payment/IntermentAppointmentCancelled", path);
                                    result.FailURL = String.Format("{0}/Payment/IntermentAppointmentFailed", path);
                                }
                                else
                                {
                                    result.Messages.AddRange(paymentTransactionResponse.Messages);
                                }
                            }
                        }
                    }
                    else
                    {
                        result.Messages.Add("A pending appointment exists for the selected contract.");
                    }

                }
                else
                {
                    result.Messages.Add("Selected date or time is already not available. Please choose another appointment date or time.");
                }

            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                result.Messages.Add(ex.Message);
            }

            return result;
        }

        [HttpGet]
        public MessageResponse CheckPendingAppointment(String paNo)
        {
            MessageResponse result = new MessageResponse();

            Boolean hasPendingAppointment = _intermentAppointmentRepository.CheckPendingAppointmentBy(paNo);
            if (!hasPendingAppointment)
            {
                result.IsSuccessful = true;
            }
            else
            {
                result.Messages.Add("A pending appointment exists for the selected contract.");
            }

            return result;
        }

        public MessageResponse UpdateIntermentAppointment([FromBody] IntermentAppointment model)
        {
            MessageResponse result = new MessageResponse();

            try
            {
                IntermentAppointment data = _intermentAppointmentRepository.GetById(model.Id);
                if (data.IsSomething())
                {
                    data.NameOfDeceased = model.NameOfDeceased;
                    data.IsSeniorCitizen = model.IsSeniorCitizen;
                    data.DateOfAppointment = model.DateOfAppointment;
                    data.TimeOfAppointment = model.TimeOfAppointment;

                    result = _intermentAppointmentRepository.Update(data);
                }
                else
                {
                    result.Messages.Add("Appointment was not found in the database");
                }
            }
            catch (Exception ex)
            {
                result.Messages.Add(ex.Message);

            }

            return result;
        }

        [System.Web.Http.HttpPost]
        public IntermentAppointmentTableSearchModel GetIntermentAppointmentListTable([FromBody] DataFilterModel filter)
        {
            IntermentAppointmentTableSearchModel result = new IntermentAppointmentTableSearchModel();

            List<IntermentAppointment> model = _intermentAppointmentRepository.GetUserIntermentAppointmentsBy(filter.StatusCode).ToList();

            if (model.Any() && filter.SearchTerm.IsSomething())
            {
                filter.SearchTerm = filter.SearchTerm.ToLower();

                model = model.Where(t => t.ReferenceNo.ToLower().Contains(filter.SearchTerm)
                || t.PANo.ToLower().Contains(filter.SearchTerm)
                || t.DateOfAppointment.ToString("MM/dd/yyyy").Contains(filter.SearchTerm)).ToList();
            }

            result.TotalRows = model.Count();
            result.PageIndex = filter.PageIndex;

            result.Data = model.ToList().Skip(filter.PageIndex * filter.NumberOfRows).Take(filter.NumberOfRows).Select(t => new TableRetrievalIntermentAppointmentTableViewModel(t)).OrderBy(t => t.DateOfAppointment).ThenBy(p => p.TimeSlotId).ToList();

            return result;
        }
        public List<Reference> GetReferenceByReferenceType(string referenceTypeCode)
        {
            return _referenceRepository.GetByReferenceTypeCode(referenceTypeCode).ToList();
        }
        public IntermentAppointment GetIntermentAppointmentById(int id)
        {
            return _intermentAppointmentRepository.GetById(id);
        }

        public async Task<IntermentFullDetailsViewModel> GetIntermentAppointmentDetailsByAppointmentId(int id)
        {
            IntermentFullDetailsViewModel fullAppointmentDetails = new IntermentFullDetailsViewModel();
            fullAppointmentDetails.intermentAppointmentDetails = _intermentAppointmentDetailsRepository.GetByAppointmentId(id).OrderBy(x => x.Id).ToList();
            fullAppointmentDetails.intermentFees = _intermentFeeRepository.GetByAppointmentId(id).OrderBy(x => x.Id).ToList();
            fullAppointmentDetails.intermentRequirements = _intermentRequirementsRepository.GetByAppointmentId(id).OrderBy(x => x.Id).ToList();

            return fullAppointmentDetails;
        }

        public IntermentAppointment GetIntermentAppointmentByIdUser(int id)
        {
            int userId = WebAuthObject.AuthenticatedUser.IsSomething() ? WebAuthObject.AuthenticatedUser.UI : 0;

            return _intermentAppointmentRepository.GetAppointmentByIdUser(id, userId);
        }

        public List<String> GetAvailableAppointmentTime(DateTime date)
        {
            return _intermentAppointmentRepository.GetAvailableTime(date);
        }

        private void sample()
        {
            LotBookingParam model = new LotBookingParam();
            //1st call
            //model.ContractEntry = api GetContractByPaNoProject
            //model.PaymentTermDetails = GetPaymentTermDetailByContractEntryProject("064BBFCE-29C4-4FAD-8F95-59845FF04C8E_20220719","BAG")
        }


        [HttpGet]
        public async Task<MessageResponse> RequestForm(string paNo, string type, string projectCode, string userRole)
        {
            MessageResponse result = new MessageResponse();
            PaymentController paymentController = new PaymentController();
            PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByPurchaseAgreementNumber(paNo);
            TempLotBooking tempLotBooking = new TempLotBooking();

            TempLotBooking tempLotBookings = new TempLotBooking();
            BAFResponse bafForm = new BAFResponse();
            ProspectInfo prospectInfo = new ProspectInfo();

            if (paymentTransaction.IsSomething())
            {
                tempLotBooking = _tempLotBookingRepository.GetById(Convert.ToInt32(paymentTransaction.TempLotBookingId));
            }
            else
            {
                tempLotBooking = null;
            }

            if (tempLotBooking.IsNothing())
            {
                RequestLotBookingParam model = new RequestLotBookingParam();

                // Get Contract Entry
                String getContractUrl = String.Format("/api/Reference/GetContractByPaNoProject?paNumber={0}&projectCode={1}", paNo, projectCode);
                PMSRequestContractModel contractEntry = await APIHandler.GetPMSItem<PMSRequestContractModel>(getContractUrl);
                model.ContractEntry = contractEntry;

                //Set Parameters for temp lot booking
                tempLotBookings.ProjectCode = projectCode;
                tempLotBookings.LotListPrice = model.ContractEntry.LotListPrice;
                tempLotBookings.VATOne = model.ContractEntry.VatAccrued;
                tempLotBookings.VATTwo = model.ContractEntry.VatAccruedTwo;
                tempLotBookings.VATPercent = model.ContractEntry.VatPercent;
                tempLotBookings.MCFReserved = model.ContractEntry.McfReserved;
                tempLotBookings.MCFReservedTwo = model.ContractEntry.McfReservedTwo;
                tempLotBookings.TotalPriceAmount = model.ContractEntry.TotalPriceAmount;
                tempLotBookings.PaymentPlanId = model.ContractEntry.PaymentPlan.Id;
                tempLotBookings.PaymentPlanKey = model.ContractEntry.PaymentPlan.Key;
                tempLotBookings.AgentId = model.ContractEntry.Agent.Id;
                tempLotBookings.AgentKey = model.ContractEntry.Agent.Key;
                tempLotBookings.LotId = model.ContractEntry.Lot.Id;
                tempLotBookings.LotKey = model.ContractEntry.Lot.Key;
                tempLotBookings.CreatedDate = model.ContractEntry.ContractDate;
                tempLotBookings.InventoryDiscount = model.ContractEntry.InventoryDiscount;
                tempLotBookings.DiscountOne = model.ContractEntry.DiscountOne;
                tempLotBookings.PaymentPlanId = model.ContractEntry.PaymentPlan.Id;
                tempLotBookings.PaymentPlanKey = model.ContractEntry.PaymentPlan.Key;
                tempLotBookings.Customer = new Customer();


                // Get Customer
                if (userRole == "Admin" || userRole == "SUP")
                {
					String getProspectUrl = String.Format("api/Reference/GetProspectByPaCode?paNo={0}&projectCode={1}", paNo, projectCode);
					ExistingCustomerViewModel2 prospectModel = await APIHandler.GetPMSItem<ExistingCustomerViewModel2>(getProspectUrl);
                    List<BeneficiariesViewModel> beneficiariesModel = new List<BeneficiariesViewModel>();

                    if (prospectModel.ComposedId.IsSomething())
                    {
                        String getBeneficiariesUrl = String.Format("api/Reference/GetBeneficiariesByProspectId?ProspectIdKey={0}&ProjectCode={1}", prospectModel.ComposedId, projectCode);
                        beneficiariesModel = await APIHandler.GetPMSList<BeneficiariesViewModel>(getBeneficiariesUrl);
                    }

                    if (prospectModel.IsSomething() && tempLotBookings.IsSomething())
                    {
						tempLotBookings.Customer.FirstName = prospectModel.FirstName;
						tempLotBookings.Customer.MiddleName = prospectModel.MiddleName;
						tempLotBookings.Customer.LastName = prospectModel.Surname;
						tempLotBookings.Customer.MobileNumber = prospectModel.MobileNumber;
						tempLotBookings.Customer.ProvinceIdKey = prospectModel.Province.Id +"_"+ prospectModel.Province.Key;
						tempLotBookings.Customer.TownCityIdKey = prospectModel.TownOrCity.Id + "_" + prospectModel.TownOrCity.Key;
						tempLotBookings.Customer.BarangayIdKey = prospectModel.Barangay.Id + "_" + prospectModel.Barangay.Key;
						tempLotBookings.Customer.Street = prospectModel.Street;
						tempLotBookings.Customer.CivilStatusIdKey = prospectModel.CivilStatus.Id + "_" + prospectModel.CivilStatus.Key;
						tempLotBookings.Customer.Birthdate = prospectModel.DateOfBirth;
                        if (beneficiariesModel.IsSomething())
                        {
							tempLotBookings.Customer.ContactFirstName = beneficiariesModel[0].FirstName;
							tempLotBookings.Customer.ContactMiddleName = beneficiariesModel[0].MiddleName;
							tempLotBookings.Customer.ContactLastName = beneficiariesModel[0].Surname;
							tempLotBookings.Customer.ContactContactNumber = prospectModel.MobileNumber;
							tempLotBookings.Customer.ContactRelation = beneficiariesModel[0].Relationship;
						}
                        else
                        {

							tempLotBookings.Customer.ContactFirstName = "None";
							tempLotBookings.Customer.ContactMiddleName = "None";
							tempLotBookings.Customer.ContactLastName = "None";
							tempLotBookings.Customer.ContactContactNumber = "None";
							tempLotBookings.Customer.ContactRelation = "None";
						}
					}
				}
                else
				{
					tempLotBookings.Customer = _customerRepository.GetById(WebAuthObject.AuthenticatedUser.UI);
				}

                // Set Booking Payment Term Details
                //RequestBookingPaymentTermDetail bookingPaymentTermDetail = new RequestBookingPaymentTermDetail();
                //bookingPaymentTermDetail.PaymentTermDetailId = contractEntry.PaymentPlanId;
                //bookingPaymentTermDetail.PaymentTermDetailId = contractEntry.PaymentPlanKey;

                //paymentTransaction.PurchaseAgreementNumber = model.ContractEntry.PurchaseAgreementNumber;

                prospectInfo = await paymentController.GetProspectInfoPAProject(tempLotBookings, paNo, projectCode);
                prospectInfo.IsRequest = true;

                bafForm = paymentController.SetCustomerInfoBAF(tempLotBookings, model.ContractEntry.PurchaseAgreementNumber, (model.ContractEntry.TotalPriceAmount - model.ContractEntry.DiscountOne) - model.ContractEntry.InventoryDiscount, prospectInfo);

                AppConfig appConfig = _appConfigRepository.GetCode("SERVER_FILE_PATH");
                List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                EmailAttachmentViewModel attachment = new EmailAttachmentViewModel();

                if (type == "BAF")
                {
                    paymentController.SetPDFAsEmailAttachment3(bafForm.BAFFormHTML, String.Format("{0} - BAF", paNo), "BAF", "pdf", appConfig.Value, out attachment, projectCode);
                    attachments.Add(attachment);

                    result.IsSuccessful = true;
                    result.Messages.Add("You have successfully requested your Buyer's Application Form.");
                }
                else if (type == "PA")
                {
                    String paForm = await paymentController.SetPurchaseAgreementsForm(tempLotBookings, paNo, bafForm.PaymentPlan, prospectInfo);
                    paymentController.SetPDFAsEmailAttachment3(paForm, String.Format("{0} - PURCHASE AGREEMENT FORM", paNo), "PA", "pdf", appConfig.Value, out attachment, projectCode);
                    attachments.Add(attachment);

                    result.IsSuccessful = true;
                    result.Messages.Add("You have successfully requested your Purchase Agreement Form.");
                }
                else
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Data not found. Please contact our customer service immediately.");
                }

                //Send PA and BAF to Sales and Admin
                if (tempLotBookings.IsSomething())
                {
                    //Set email of designated sales and admin
                    String supervisorProjectCode = "SALES_ADMIN_" + projectCode;
                    Reference supervisorEmail = _referenceRepository.GetByReferenceCode(supervisorProjectCode);
                    String emailTo = supervisorEmail.Name;

                    String message = String.Format("<html>The file attached is the unofficial Purchase Agreement Form and BAF of <b>{0} {1} {2}</b></html>", tempLotBookings.Customer.FirstName, tempLotBookings.Customer.MiddleName, tempLotBookings.Customer.LastName);
                    String emailSubject = "MyForestLake Lot Booking";
                    await EmailSender.SendMailAsync(message, emailSubject, emailTo, attachments);
                }
            }
            else
            {
                LotBookingParam model = new LotBookingParam();
                model.ContractEntry = new PMSContractModel(tempLotBooking);

                tempLotBookings = tempLotBooking;

				prospectInfo = await paymentController.GetProspectInfoPAProject(tempLotBookings, paNo, projectCode);
				prospectInfo.IsRequest = true;

                bafForm = paymentController.SetCustomerInfoBAF(tempLotBookings, paymentTransaction.PurchaseAgreementNumber, model.ContractEntry.TotalPriceAmount - model.ContractEntry.InventoryDiscount, prospectInfo);

                AppConfig appConfig = _appConfigRepository.GetCode("SERVER_FILE_PATH");
                List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                EmailAttachmentViewModel attachment = new EmailAttachmentViewModel();

                if (paymentTransaction.IsSomething() && type == "BAF")
                {
                    paymentController.SetPDFAsEmailAttachment3(bafForm.BAFFormHTML, String.Format("{0} - BAF", paymentTransaction.PurchaseAgreementNumber), "BAF", "pdf", appConfig.Value, out attachment, tempLotBooking.ProjectCode);
                    attachments.Add(attachment);

                    result.IsSuccessful = true;
                    result.Messages.Add("You have successfully requested your Buyer's Application Form.");
                }
                else if (paymentTransaction.IsSomething() && type == "PA")
                {
                    String paForm = await paymentController.SetPurchaseAgreementsForm(tempLotBookings, paNo, bafForm.PaymentPlan, prospectInfo);
                    paymentController.SetPDFAsEmailAttachment3(paForm, String.Format("{0} - PURCHASE AGREEMENT FORM", paNo), "PA", "pdf", appConfig.Value, out attachment, tempLotBooking.ProjectCode);
                    attachments.Add(attachment);

                    result.IsSuccessful = true;
                    result.Messages.Add("You have successfully requested your Purchase Agreement Form.");
                }
                else
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Data not found. Please contact our customer service immediately.");
                }

                //Send PA and BAF to Sales and Admin
                if (tempLotBookings.IsSomething())
                {
                    //Set email of designated sales and admin
                    String supervisorProjectCode = "SALES_ADMIN_" + projectCode;
                    Reference supervisorEmail = _referenceRepository.GetByReferenceCode(supervisorProjectCode);
                    String emailTo = supervisorEmail.Name;

                    String message = String.Format("<html>The file attached is the unofficial Purchase Agreement Form and BAF of <b>{0} {1} {2}</b></html>", tempLotBookings.Customer.FirstName, tempLotBookings.Customer.MiddleName, tempLotBookings.Customer.LastName);
                    String emailSubject = "MyForestLake Lot Booking";
                    await EmailSender.SendMailAsync(message, emailSubject, emailTo, attachments);
                }
            }

            return result;
        }
        public async Task<OtherInfoViewModel> GetOtherInfo(String paNo, String projectCode)
        {
            OtherInfoViewModel model = new OtherInfoViewModel();

            if (WebAuthObject.AuthenticatedUser.IsSomething())
            {
                Customer customer = _customerRepository.GetById(WebAuthObject.AuthenticatedUser.UI);


                if (customer.IsSomething())
                {
                    string contractInfoURL = String.Format("api/Reference/GetContractOtherInfo");
                    string soaCurrentYearURL = String.Format("api/Reference/GetSOACurrentYear");


                    model.FirstName = customer.FirstName;
                    model.LastName = customer.LastName;
                    model.MiddleName = customer.MiddleName;
                    model.MobileNo = customer.MobileNumber;
                    model.EmailAddress = customer.EmailAddress;

                    ValidateCustomerViewModel param = new ValidateCustomerViewModel()
                    {
                        FirstName = customer.FirstName,
                        LastName = customer.LastName,
                        MobileNo = customer.MobileNumber,
                        Birthdate = customer.Birthdate,
                        EmailAddress = customer.EmailAddress,
                        Project = projectCode,
                        PANo = paNo,
                        IsCustomerExisting = true
                    };

                    OtherInfoViewModel otherInfo = await APIHandler.PostToPMS<OtherInfoViewModel>(contractInfoURL, param);

                    if (otherInfo.IsSomething())
                    {
                        model.PANo = otherInfo.PANo;
                        model.Lot = otherInfo.Lot;
                        model.Site = otherInfo.Site;

                        SOAOtherInfoResult bills = await APIHandler.PostToPMS<SOAOtherInfoResult>(soaCurrentYearURL, param);
                        model.Bills = bills.StatementOfAccounts;

                        String coPath = String.Format("{0}\\{1}\\", "C:\\Files_TEST", "CO");
                        String paPath = String.Format("{0}\\{1}\\", "C:\\Files_TEST", "PA");
                        String bafPath = String.Format("{0}\\{1}\\", "C:\\Files_TEST", "BAF");

                        if (WebAuthObject.IsProductionStage)
                        {
                            //For the meantime only
                            coPath = String.Format("{0}\\{1}\\", "C:\\Files", "CO");
                            bafPath = String.Format("{0}\\{1}\\", "C:\\Files", "BAF");
                            paPath = String.Format("{0}\\{1}\\", "C:\\Files", "PA");

                            model.HasCO = File.Exists(String.Concat(coPath, String.Concat(paNo, ".pdf")));
                            model.HasBAF = File.Exists(String.Concat(bafPath, String.Concat(paNo, " - BAF.pdf")));
                            model.HasPA = File.Exists(String.Concat(paPath, String.Concat(paNo, " - PURCHASE AGREEMENT FORM.pdf")));
                            //--Uncomment Below for PROD
                            //AppConfig appConfig = _appConfigRepository.GetCode("SERVER_FILE_PATH");
                            //path = String.Format("{0}\\{1}\\", appConfig.Value, "CO");

                            //using (new Impersonator("mtocana", "WORKGROUP", "Mto12042019"))
                            //{
                            //    String fileName = String.Concat(paNo, ".pdf");
                            //    model.HasCO = File.Exists(String.Concat(path, fileName));
                            //}
                        }
                        else
                        {
                            model.HasCO = File.Exists(String.Concat(coPath, String.Concat(paNo, ".pdf")));
                            model.HasBAF = File.Exists(String.Concat(bafPath, String.Concat(paNo, " - BAF.pdf")));
                            model.HasPA = File.Exists(String.Concat(paPath, String.Concat(paNo, " - PURCHASE AGREEMENT FORM.pdf")));
                        }
                    }
                }

            }



            return model;
        }

        //public async Task<List<PaymentsViewModel>> GetLastPaymentsPosted(int id, String paNo, String projectCode)
        //{
        //    List<PaymentsViewModel> model = new List<PaymentsViewModel>();

        //    Customer customer = _customerRepository.GetById(id);

        //    if (customer.IsSomething())
        //    {
        //        string lastPaymentsPostedURL = String.Format("api/Reference/GetLastPaymentsPosted?paNo={0}&projectCode={1}", paNo, projectCode);
        //        List<PaymentsViewModel> payments = await APIHandler.GetPMSList<PaymentsViewModel>(lastPaymentsPostedURL);

        //        if (payments.IsSomething() && payments.Any(t => t.EmailAddress == customer.EmailAddress))
        //        {
        //            model = payments.Where(t => t.EmailAddress == customer.EmailAddress).ToList();
        //        }
        //    }

        //    return model;
        //}

        public async Task<LastPaymentReceived> GetLastPaymentReceived(Guid ProspectId, String PAno, String projectCode)
        {
            LastPaymentReceived model = new LastPaymentReceived();

            string lastPaymentsPostedURL = String.Format("api/Reference/GetLastPaymentReceived");

            Validate_BPS_CustomerInfo param = new Validate_BPS_CustomerInfo
            {
                ProspectId = ProspectId,
                PANo = PAno,
                ProjectCode = projectCode
            };

            model = await APIHandler.PostToPMS<LastPaymentReceived>(lastPaymentsPostedURL, param);

            return model;
        }

        public async Task<LastPaymentReceived> GetLastPaymentReceived2(String PAno, String projectCode)
        {
            LastPaymentReceived model = new LastPaymentReceived();

            string lastPaymentsPostedURL = String.Format("api/Reference/GetLastPaymentReceived2");

            Validate_BPS_CustomerInfo param = new Validate_BPS_CustomerInfo
            {
                PANo = PAno,
                ProjectCode = projectCode
            };

            model = await APIHandler.PostToPMS<LastPaymentReceived>(lastPaymentsPostedURL, param);

            return model;
        }

        public async Task<LastPaymentPostedResult> GetLastPaymentsPosted(String paNo, String projectCode)
        {
            LastPaymentPostedResult model = new LastPaymentPostedResult();

            if (WebAuthObject.AuthenticatedUser.IsSomething())
            {
                Customer customer = _customerRepository.GetById(WebAuthObject.AuthenticatedUser.UI);

                if (customer.IsSomething())
                {
                    ValidateCustomerViewModel param = new ValidateCustomerViewModel()
                    {
                        FirstName = customer.FirstName,
                        LastName = customer.LastName,
                        MobileNo = customer.MobileNumber,
                        Birthdate = customer.Birthdate,
                        Project = projectCode,
                        PANo = paNo
                    };

                    string lastPaymentsPostedURL = String.Format("api/Reference/GetLastPaymentsPosted");
                    model = await APIHandler.PostToPMS<LastPaymentPostedResult>(lastPaymentsPostedURL, param);
                }
            }


            return model;
        }

        #endregion

        #region My Account

        [HttpPost]
        public async Task<MyAccountSearchModel> GetCustomerPortalAccountInfoTable(DataFilterModel param)
        {
            MyAccountSearchModel result = new MyAccountSearchModel();
            result.Data = new List<TableRetrievalMyAccountViewModel>();

            if (WebAuthObject.IsAuthenticated)
            {
                SHAPaydollarSecure sha1 = new SHAPaydollarSecure();
                String path = HttpContext.Current.Request.Url.GetLeftPart(UriPartial.Authority);

                try
                {
                    Customer customer = _customerRepository.GetByUserId(WebAuthObject.AuthenticatedUser.UI);

                    if (customer.IsSomething())
                    {
                        param.FirstName = customer.FirstName;
                        param.LastName = customer.LastName;
                        param.MobileNo = customer.MobileNumber;
                        param.ProjectCodes = customer.User.ProjectCodes;
                        param.EmailAddress = customer.EmailAddress;

                        var accountInfoURL = "api/Reference/GetCustomerPortalAccountInfoTable";

                        var host = WebAuthObject.PSCLocalApi;

                        MyAccountSearchModel accountInfoResult = await APIHandler.PostToPMS<MyAccountSearchModel>(accountInfoURL, param);
                        if (accountInfoResult.IsSomething())
                        {
                            result = accountInfoResult;
                        }

                        List<PaymentTransaction> payments = new List<PaymentTransaction>();

                        if (result.Data.Any())
                        {
                            var soa = result.Data.FirstOrDefault();

                            //payments = _paymentTransactionRepository.GetBySOADueDate(soa.DueDate.IsSomething() ? soa.DueDate.Value : DateTime.MinValue).ToList();
                        }

                        foreach (var item in result.Data)
                        {
                            //Get SOA
                            String headerURL = String.Format("api/Reference/GetCustomerPortalSOAHeader?cutOffDate={0}&paNo={1}&projectCode={2}", item.CutOffDateFormatted, item.PurchaseAgreementNumber, item.ProjectCode);
                            String pastDueURL = String.Format("api/Reference/GetCustomerPortalSOAPastDue?cutOffDate={0}&paNo={1}&projectCode={2}", item.CutOffDateFormatted, item.PurchaseAgreementNumber, item.ProjectCode);
                            List<SOAHeader> soaHeaders = await APIHandler.GetPMSList<SOAHeader>(headerURL);
                            List<SOAPastDue> sOAPastDues = await APIHandler.GetPMSList<SOAPastDue>(pastDueURL);
                            SOAHeader headerData = soaHeaders.FirstOrDefault();
                            if (headerData.IsSomething())
                            {
                                if (headerData.IsVoucherable)
                                {
                                    string lotInfoURL = String.Format("api/Reference/GetLotByDescriptionAndSite?lotDescription={0}&projectCode={1}", headerData.LotDescription, item.ProjectCode);
                                    LotViewModel lotData = await APIHandler.GetPMSItem<LotViewModel>(lotInfoURL);

                                    string paymentPlanURL = String.Format("api/Reference/GetPaymentPlanBy?code={0}", headerData.PaymentPlan);
                                    PMSPaymentPlanModel pms_Plans = await APIHandler.GetPMSItem<PMSPaymentPlanModel>(paymentPlanURL);

                                    if (pms_Plans.IsSomething())
                                    {
                                        if (lotData.IsSomething())
                                        {
                                            var VoucherData = _voucherCodesRepository.GetVoucherSOA(item.ProjectCode, lotData.PhaseCode, lotData.SectorCode, lotData.LotClassCode, pms_Plans.ComposedId);

                                            if (VoucherData.IsSomething())
                                            {
                                                item.NetComm = VoucherData.DiscountAmount;
                                                decimal currentMAP = item.AmountFormatted.ToDecimal() - item.NetComm;
                                                item.AmountFormatted = currentMAP.ToString();
                                            }
                                        }
                                    }

                                }
                            }
                            payments = _paymentTransactionRepository.GetBySOADueDate(item.DueDate.IsSomething() ? item.DueDate.Value : DateTime.MinValue).ToList();

                            var payment = payments.Where(t => t.PurchaseAgreementNumber == item.PurchaseAgreementNumber && t.SOADueDate == item.DueDate).FirstOrDefault(t => t.Amount >= item.Amount && t.Status == "0");

                            //var payment = payments.Where(t => t.PurchaseAgreementNumber == item.PurchaseAgreementNumber && t.SOADueDate == item.DueDate)
                            //    .OrderByDescending(t => t.Id).FirstOrDefault(t => t.Amount >= item.Amount);

                            item.AmountToPay = item.Amount;
                            item.SuccessURL = String.Format("{0}/Payment/Success", path);
                            item.FailURL = String.Format("{0}/Payment/Failed", path);

                            if (payment.IsSomething())
                            {
                                item.Status = (payment.Status == "0") ? "Paid" : "Unpaid";
                            }
                            else if (item.Amount > 0)
                            {
                                item.Status = "Unpaid";
                            }

                            //data.Status = payment.IsSomething() && (payment.Status == "0" || payment.Amount >= item.Amount) ? "Paid" : "Unpaid";

                            //item.Status = item.Amount == 3400 ? "Paid" : "Unpaid";

                            if (item.AmountToPay == 0)
                            {
                                item.Status = "Posted";
                            }
                        }
                    }

                    return result;

                }
                catch (Exception ex)
                {
                    LogUtility.WriteLog(LogUtility.Types.Exception, "GetCustomerPortalAccountInfoTable", ex.Message);
                }
            }

            return result;
        }

        public PaymentResponse SOAPayment([FromBody] PaymentTransaction model)
        {
            PaymentResponse result = new PaymentResponse();
            try
            {
                SHAPaydollarSecure sha1 = new SHAPaydollarSecure();

                AsiaPay asiaPayConfig = GetAsiaPayConfig();
                if (asiaPayConfig.IsSomething())
                {
                    String path = HttpContext.Current.Request.Url.GetLeftPart(UriPartial.Authority);

                    String secureHashSecret = asiaPayConfig.SecureHashSecret;
                    model.MerchantId = asiaPayConfig.MerchantId;
                    model.CurrCode = asiaPayConfig.CurrCode;
                    model.MPSMode = asiaPayConfig.MPSMode;
                    model.Language = asiaPayConfig.Language;
                    model.PayType = asiaPayConfig.PayType;
                    model.PayMethod = asiaPayConfig.PayMethod;

                    model.OrderRef = _appConfigRepository.GetSeriesBy("SOA_REFERENCE");
                    model.SecureHash = sha1.generatePaymentSecureHash(model.MerchantId, model.OrderRef, model.CurrCode, model.Amount.ToString(), model.PayType, secureHashSecret);
                    model.PaymentFromId = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_SOA").Id;
                    model.PaymentOptionId = _referenceRepository.GetByReferenceCode("PAYMENT_OPTIONS_PESOPAY").Id;
                    model.Amount = model.Amount + model.AdvancePayment;

                    MessageResponse createResponse = CreatePaymentTransaction(model);
                    if (createResponse.IsSuccessful)
                    {
                        PaymentTransaction data = _paymentTransactionRepository.GetById(createResponse.Id);

                        result = new PaymentResponse()
                        {
                            MerchantId = data.MerchantId,
                            OrderRef = data.OrderRef,
                            Amount = data.Amount,
                            CurrCode = data.CurrCode,
                            MPSMode = data.MPSMode,
                            PayType = data.PayType,
                            Language = data.Language,
                            PayMethod = data.PayMethod,
                            SecureHash = sha1.generatePaymentSecureHash(data.MerchantId, data.OrderRef, data.CurrCode, data.Amount.ToString(), data.PayType, secureHashSecret)
                        };
                    }
                    else
                    {
                        result.Messages = createResponse.Messages;
                    }

                    result.IsSuccessful = createResponse.IsSuccessful;
                }
                else
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Something went wrong with your payment. Please contact our support.");
                }
            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                result.Messages.Add("Something went wrong with your payment. Please contact our support.");
                LogUtility.WriteLog(LogUtility.Types.Exception, "SOA Payment", ex.Message);
            }


            return result;
        }

        public PaymentResponse SOAPaymentExpress([FromBody] PaymentTransaction model)
        {
            PaymentResponse result = new PaymentResponse();
            try
            {
                SHAPaydollarSecure sha1 = new SHAPaydollarSecure();

                AsiaPay asiaPayConfig = GetAsiaPayConfig();
                if (asiaPayConfig.IsSomething())
                {
                    String path = HttpContext.Current.Request.Url.GetLeftPart(UriPartial.Authority);

                    String secureHashSecret = asiaPayConfig.SecureHashSecret;
                    model.CreatedBy = "default";
                    model.MerchantId = asiaPayConfig.MerchantId;
                    model.CurrCode = asiaPayConfig.CurrCode;
                    model.MPSMode = asiaPayConfig.MPSMode;
                    model.Language = asiaPayConfig.Language;
                    model.PayType = asiaPayConfig.PayType;
                    model.PayMethod = asiaPayConfig.PayMethod;

                    model.OrderRef = _appConfigRepository.GetSeriesBy("SOA_REFERENCE");
                    model.SecureHash = sha1.generatePaymentSecureHash(model.MerchantId, model.OrderRef, model.CurrCode, model.Amount.ToString(), model.PayType, secureHashSecret);
                    model.PaymentFromId = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_SOA_EXPRESS").Id;
                    model.PaymentOptionId = _referenceRepository.GetByReferenceCode("PAYMENT_OPTIONS_PESOPAY").Id;
                    model.Description = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_SOA_EXPRESS").Name;

                    MessageResponse createResponse = CreatePaymentTransaction(model);
                    if (createResponse.IsSuccessful)
                    {
                        PaymentTransaction data = _paymentTransactionRepository.GetById(createResponse.Id);

                        var hashids = new Hashids(WebConfigurationManager.AppSettings["hashedIdSalt"], Int32.Parse(WebConfigurationManager.AppSettings["soacharpayment"]));
                        var hashedTransactionId = hashids.Encode(data.Id);

                        result = new PaymentResponse()
                        {
                            PaymentRef = hashedTransactionId,
                            MerchantId = data.MerchantId,
                            OrderRef = data.OrderRef,
                            Amount = data.Amount,
                            CurrCode = data.CurrCode,
                            MPSMode = data.MPSMode,
                            PayType = data.PayType,
                            Language = data.Language,
                            PayMethod = data.PayMethod,
                            SecureHash = model.SecureHash
                        };

                        result.Messages.Add("Pesopay");
                    }
                    else
                    {
                        result.Messages = createResponse.Messages;
                    }

                    result.IsSuccessful = createResponse.IsSuccessful;
                }
                else
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Something went wrong with your payment. Please contact our support.");
                }
            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                result.Messages.Add("Something went wrong with your payment. Please contact our support.");
                LogUtility.WriteLog(LogUtility.Types.Exception, "SOA Payment", ex.Message);
            }


            return result;
        }
        public PaymentResponse SOAPaymentPaypal([FromBody] PaymentTransaction model)
        {
            PaymentResponse result = new PaymentResponse();
            try
            {
                //soaPaypal
                //PAYMENT_FROM_SOA_EXPRESS

                model.OrderRef = _appConfigRepository.GetSeriesBy("SOA_REFERENCE");
                model.PaymentFromId = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_SOA").Id;
                model.PaymentOptionId = _referenceRepository.GetByReferenceCode("PAYMENT_OPTIONS_PAYPAL").Id;
                model.Description = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_SOA").Name;

                MessageResponse createResponse = CreatePaymentTransaction(model);

                if (createResponse.IsSuccessful)
                {
                    PaymentTransaction data = _paymentTransactionRepository.GetById(createResponse.Id);

                    if (data.IsSomething())
                    {
                        result = new PaymentResponse()
                        {
                            OrderRef = data.OrderRef.RemoveWhitespace(),
                            Amount = data.Amount,
                        };
                    }
                }
                else
                {
                    result.Messages = createResponse.Messages;
                }
                result.IsSuccessful = createResponse.IsSuccessful;

            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                result.Messages.Add("Something went wrong with your payment. Please contact our support.");
                LogUtility.WriteLog(LogUtility.Types.Exception, "SOA Payment", ex.Message);
            }


            return result;
        }

        public PaymentResponse SOAPaymentExpressPaypal([FromBody] PaymentTransaction model)
        {
            PaymentResponse result = new PaymentResponse();
            try
            {
                //soaPaypal

                //UserAuthenticationViewModel modelx = new UserAuthenticationViewModel();


                //AuthenticationViewModel userVM = new AuthenticationViewModel()
                //{
                //    UI = 0,
                //    UN = "",
                //    FL = false,
                //    PC = "",
                //    FN = "Jayson R. Mencidor",
                //    RC = false
                //}; 

                //HttpContext.Current.Response.SetAuthCookieValues<AuthenticationViewModel>(modelx.Username,true, String.Empty, true, 60, userVM);
                model.CreatedBy = "default";
                model.OrderRef = _appConfigRepository.GetSeriesBy("SOA_REFERENCE");
                model.PaymentFromId = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_SOA_EXPRESS").Id;
                model.PaymentOptionId = _referenceRepository.GetByReferenceCode("PAYMENT_OPTIONS_PAYPAL").Id;
                model.Description = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_SOA_EXPRESS").Name;


                MessageResponse createResponse = CreatePaymentTransaction(model);

                if (createResponse.IsSuccessful)
                {
                    PaymentTransaction data = _paymentTransactionRepository.GetById(createResponse.Id);

                    if (data.IsSomething())
                    {
                        result = new PaymentResponse()
                        {
                            OrderRef = data.OrderRef.RemoveWhitespace(),
                            Amount = data.Amount,
                        };
                    }
                }
                else
                {
                    result.Messages = createResponse.Messages;
                }
                result.IsSuccessful = createResponse.IsSuccessful;

            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                result.Messages.Add("Something went wrong with your payment. Please contact our support.");
                LogUtility.WriteLog(LogUtility.Types.Exception, "SOA Payment", ex.Message);
            }


            return result;
        }
        public PaymentResponse DragonpaySOAPayment([FromBody] PaymentTransaction model)
        {
            PaymentResponse result = new PaymentResponse();
            Customer customer = _customerRepository.GetById(WebAuthObject.AuthenticatedUser.UI);
            try
            {
                SHAPaydollarSecure sha1 = new SHAPaydollarSecure();

                Dragonpay dragonPayConfig = GetDragonpayConfig();

                if (dragonPayConfig.IsSomething())
                {
                    String path = HttpContext.Current.Request.Url.GetLeftPart(UriPartial.Authority);

                    model.MerchantId = dragonPayConfig.MerchantId;
                    model.CurrCode = dragonPayConfig.Ccy;

                    model.OrderRef = _appConfigRepository.GetSeriesBy("SOA_REFERENCE");
                    model.PaymentFromId = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_SOA").Id;
                    model.PaymentOptionId = _referenceRepository.GetByReferenceCode("PAYMENT_OPTIONS_DRAGONPAY").Id;
                    model.Description = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_SOA").Name;
                    model.Email = customer.EmailAddress;
                    model.Amount = model.Amount + model.AdvancePayment;

                    MessageResponse createResponse = CreatePaymentTransaction(model);
                    if (createResponse.IsSuccessful)
                    {
                        PaymentTransaction data = _paymentTransactionRepository.GetById(createResponse.Id);

                        result = new PaymentResponse()
                        {
                            MerchantId = data.MerchantId,
                            OrderRef = data.OrderRef,
                            Amount = data.Amount,
                        };
                    }
                    else
                    {
                        result.Messages = createResponse.Messages;
                    }

                    result.IsSuccessful = createResponse.IsSuccessful;
                }
                else
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Something went wrong with your payment. Please contact our support.");
                }
            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                result.Messages.Add("Something went wrong with your payment. Please contact our support.");
                LogUtility.WriteLog(LogUtility.Types.Exception, "SOA Payment", ex.Message);
            }


            return result;
        }
        public PaymentResponse DragonpaySOAPaymentExpress([FromBody] PaymentTransaction model)
        {
            PaymentResponse result = new PaymentResponse();
            try
            {
                SHAPaydollarSecure sha1 = new SHAPaydollarSecure();

                Dragonpay dragonPayConfig = GetDragonpayConfig();

                if (dragonPayConfig.IsSomething())
                {
                    String path = HttpContext.Current.Request.Url.GetLeftPart(UriPartial.Authority);

                    model.MerchantId = dragonPayConfig.MerchantId;
                    model.CurrCode = dragonPayConfig.Ccy;

                    model.OrderRef = _appConfigRepository.GetSeriesBy("SOA_REFERENCE");
                    model.PaymentFromId = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_SOA_EXPRESS").Id;
                    model.PaymentOptionId = _referenceRepository.GetByReferenceCode("PAYMENT_OPTIONS_DRAGONPAY").Id;
                    model.Description = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_SOA_EXPRESS").Name;

                    MessageResponse createResponse = CreatePaymentTransaction(model);
                    if (createResponse.IsSuccessful)
                    {

                        PaymentTransaction data = _paymentTransactionRepository.GetById(createResponse.Id);

                        result = new PaymentResponse()
                        {
                            MerchantId = data.MerchantId,
                            OrderRef = data.OrderRef,
                            Amount = data.Amount,
                        };

                    }
                    else
                    {
                        result.Messages = createResponse.Messages;
                    }

                    result.IsSuccessful = createResponse.IsSuccessful;
                }
                else
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Something went wrong with your payment. Please contact our support.");
                }
            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                result.Messages.Add("Something went wrong with your payment. Please contact our support.");
                LogUtility.WriteLog(LogUtility.Types.Exception, "SOA Payment", ex.Message);
            }


            return result;
        }
        public PaymentResponse OfficeSOAPayment([FromBody] PaymentTransaction model)
        {
            PaymentResponse result = new PaymentResponse();
            Customer customer = _customerRepository.GetById(WebAuthObject.AuthenticatedUser.UI);
            try
            {
                IEnumerable<PaymentTransaction> GetStatementOfAccountTransactionIfExists = _paymentTransactionRepository.GetStatementOfAccountTransactionIfExists(customer.User.Username, model.PurchaseAgreementNumber).ToList();

                if (GetStatementOfAccountTransactionIfExists.Count() > 0)
                {
                    result.IsSuccessful = false;
                    result.Messages.Add(String.Format("You already have created an existing transaction with Purchase Agreement Number: {0}.", model.PurchaseAgreementNumber));
                }
                else
                {
                    String path = HttpContext.Current.Request.Url.GetLeftPart(UriPartial.Authority);

                    model.MerchantId = "OFFICE";
                    model.CurrCode = "PHP";

                    model.OrderRef = _appConfigRepository.GetSeriesBy("SOA_REFERENCE");
                    model.PaymentFromId = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_SOA").Id;
                    model.PaymentOptionId = _referenceRepository.GetByReferenceCode("PAYMENT_OPTIONS_OFFICE").Id;
                    model.Description = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_SOA").Name;
                    model.Email = customer.EmailAddress;
                    model.Amount = model.Amount + model.AdvancePayment;

                    MessageResponse createResponse = CreatePaymentTransaction(model);
                    if (createResponse.IsSuccessful)
                    {
                        PaymentTransaction data = _paymentTransactionRepository.GetById(createResponse.Id);

                        result = new PaymentResponse()
                        {
                            MerchantId = data.MerchantId,
                            OrderRef = data.OrderRef,
                            Amount = data.Amount,
                        };
                        result.IsSuccessful = true;
                        result.Messages.Add("You have sent your transaction successfully.");
                    }
                    else
                    {
                        result.IsSuccessful = false;
                        result.Messages.Add("Something went wrong with your payment. Please contact our support.");
                    }
                }

            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                result.Messages.Add("Something went wrong with your payment. Please contact our support.");
                LogUtility.WriteLog(LogUtility.Types.Exception, "SOA Payment", ex.Message);
            }


            return result;
        }

        #endregion

        #region Payment Transaction


        public MessageResponse CreatePaymentTransaction([FromBody] PaymentTransaction model)
        {
            MessageResponse result = new MessageResponse();

            try
            {
                result = _paymentTransactionRepository.Create(model);
            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                result.Messages.Add(ex.Message);
                LogUtility.WriteLog(LogUtility.Types.Exception, "Payment Creation", ex.Message);
                throw;
            }

            return result;
        }

        #endregion

        #region Temp Booking

        [HttpGet]
        public MessageResponse GetCustomerID()
        {
            MessageResponse result = new MessageResponse();
            User user = _userRepository.GetById(WebAuthObject.AuthenticatedUser.UI);
            if (user.ID_path.IsSomething())
            {
                result.IsSuccessful = true;
                result.IsLaunchAccount = user.IsLaunchAccount;
            }
            return result;
        }

        [HttpGet]
        public async Task<MessageResponse> CheckVoucherIfValid(string voucherCode, string paymentPlan, string lotIdKey, string projectCode)
        {
            MessageResponse result = new MessageResponse();
            result.IsSuccessful = false;
            IEnumerable<VoucherCodes> Voucher = _voucherCodesRepository.GetByCodeList(voucherCode, paymentPlan);

            if (Voucher.IsSomething())
            {
                //Get Lot Data
                LotViewModel selectedLot = await APIHandler.GetPMSItem<LotViewModel>("api/Reference/GetLot?id=" + lotIdKey + "&projectCode=" + projectCode);
                //bool ValidatedPaymentPlan = false;
                //bool ValidatedPhase = false;
                //bool ValidatedSector = false;
                //bool ValidatedLotClass = false;

                foreach (var item in Voucher)
                {
                    if (item.PaymentPlan.ToUpper() == paymentPlan.ToUpper() && selectedLot.PhaseCode == item.Phase && selectedLot.SectorCode == item.Sector && selectedLot.LotClassCode == item.LotClass)
                    {
                        result.IsSuccessful = true;
                        result.DiscountAmount = item.DiscountAmount;
                    }
                    //if (item.PaymentPlan == paymentPlan && !ValidatedPaymentPlan)
                    //{
                    //    ValidatedPaymentPlan = true;
                    //    result.IsSuccessful = false;
                    //    result.DiscountAmount = item.DiscountAmount;
                    //}
                    //if (selectedLot.PhaseCode == item.Phase && !ValidatedPhase)
                    //{
                    //    ValidatedPhase = true;
                    //    result.IsSuccessful = false;
                    //    result.DiscountAmount = item.DiscountAmount;
                    //}
                    //if (selectedLot.SectorCode == item.Sector && !ValidatedSector)
                    //{
                    //    ValidatedSector = true;
                    //    result.IsSuccessful = false;
                    //    result.DiscountAmount = item.DiscountAmount;
                    //}
                    //if (selectedLot.LotClassCode == item.LotClass && !ValidatedLotClass)
                    //{
                    //    ValidatedLotClass = true;
                    //    result.IsSuccessful = false;
                    //    result.DiscountAmount = item.DiscountAmount;
                    //}
                }

            }
            else
            {
                result.IsSuccessful = false;
            }

            return result;
        }

        [HttpGet]
        public MessageResponse GetBrowserUsed()
        {
            MessageResponse result = new MessageResponse();

            HttpRequestBase baseRequest = ((HttpContextWrapper)Request.Properties["MS_HttpContext"]).Request as HttpRequestBase;
            HttpBrowserCapabilitiesBase browser = baseRequest.Browser;
            string browserUsed = browser.Browser + " " + browser.Version;
            result.Code = browserUsed;

            return result;
        }

        //public async Task<PaymentResponse> CreateTempBookingMultiple([FromBody]PaymentTransHeaderParam paramheader)
        public async Task<PaymentResponse> CreateTempBookingMultiple()
        {
            PaymentResponse result = new PaymentResponse();
            try
            {
                bool isLaunchAccount = WebAuthObject.AuthenticatedUser.ILA;
                bool IsLotAvailable = true;
                bool IsLotWithoutContract = true;
                var request = HttpContext.Current.Request;
                PaymentTransHeaderParam paramheader = JsonConvert.DeserializeObject<PaymentTransHeaderParam>(request["paymentTransactionParamHeader"]);
                List<LotBookingParam> LotBookingParam = paramheader.param;


                if (!isLaunchAccount)
                {
                    HttpRequestBase baseRequest = ((HttpContextWrapper)Request.Properties["MS_HttpContext"]).Request as HttpRequestBase;
                    HttpBrowserCapabilitiesBase browser = baseRequest.Browser;
                    string browserUsed = browser.Browser + " " + browser.Version;

                    foreach (var model in LotBookingParam)
                    {
                        LotViewModel selectedLot = await APIHandler.GetPMSItem<LotViewModel>("api/Reference/GetLot?id=" + ParseIdUtility.Id(model.Lot) + "_" + ParseIdUtility.Key(model.Lot) + "&projectCode=" + model.ProjectCode);

                        if (selectedLot.LotStatusName != "Available")
                        {
                            IsLotAvailable = false;
                            LogUtility.WriteLog(LogUtility.Types.Activity, "Customer Portal Temp Lot Booking Failed", "The lot with ID: " + ParseIdUtility.Id(model.Lot) + " and CompositeKey: " + ParseIdUtility.Key(model.Lot) + " has been failed to be temporarily booked on " + DateTime.Now + ".");

                            //Create Lot Booking Logs
                            LotBookingLogs lotBookingLogs = new LotBookingLogs()
                            {
                                LotId = ParseIdUtility.Id(model.Lot).ToString(),
                                LotKey = ParseIdUtility.Key(model.Lot),
                                ProjectCode = model.ProjectCode,
                                Subject = "Customer Portal Temp Lot Booking Failed " + "(" + model.PaymentOption.ToUpper() + ")",
                                Detail = "The lot with ID: " + ParseIdUtility.Id(model.Lot) + " and CompositeKey: " + ParseIdUtility.Key(model.Lot) + " has been failed to be temporarily booked on " + DateTime.Now + ".",
                                Browser = browserUsed,
                                Device = "Desktop",
                                HostName = Dns.GetHostName(),
                                IpAddress = Dns.GetHostByName(Dns.GetHostName()).AddressList[0].ToString(),
                                MacAddress = (
                                    from nic in NetworkInterface.GetAllNetworkInterfaces()
                                    where nic.OperationalStatus == OperationalStatus.Up
                                    select nic.GetPhysicalAddress().ToString()
                                ).FirstOrDefault(),
                                CreatedBy = WebAuthObject.AuthenticatedUser.UN,
                                IsSuccess = false,
                            };

                            _lotBookingLogsRepository.Create(lotBookingLogs);
                        }
                        else
                        {
                            MessageResponse checkIfHasExistingContract = await APIHandler.GetPMSItem<MessageResponse>("api/Reference/CheckLot?LotIdKey=" + ParseIdUtility.Id(model.Lot) + "_" + ParseIdUtility.Key(model.Lot) + "&ProjectCode=" + model.ProjectCode);
                            if (checkIfHasExistingContract.IsExist)
                            {
                                IsLotWithoutContract = false;
                                LogUtility.WriteLog(LogUtility.Types.Activity, "Customer Portal Temp Lot Booking Failed", "The lot with ID: " + ParseIdUtility.Id(model.Lot) + " and CompositeKey: " + ParseIdUtility.Key(model.Lot) + " has been failed to be temporarily booked on " + DateTime.Now + " due to lot has an existing contract.");

                                //Create Lot Booking Logs
                                LotBookingLogs lotBookingLogs = new LotBookingLogs()
                                {
                                    LotId = ParseIdUtility.Id(model.Lot).ToString(),
                                    LotKey = ParseIdUtility.Key(model.Lot),
                                    ProjectCode = model.ProjectCode,
                                    Subject = "Customer Portal Temp Lot Booking Failed " + "(" + model.PaymentOption.ToUpper() + ")",
                                    Detail = "The lot with ID: " + ParseIdUtility.Id(model.Lot) + " and CompositeKey: " + ParseIdUtility.Key(model.Lot) + " has been failed to be temporarily booked on " + DateTime.Now + " due to lot has an existing contract.",
                                    Browser = browserUsed,
                                    Device = "Desktop",
                                    HostName = Dns.GetHostName(),
                                    IpAddress = Dns.GetHostByName(Dns.GetHostName()).AddressList[0].ToString(),
                                    MacAddress = (
                                        from nic in NetworkInterface.GetAllNetworkInterfaces()
                                        where nic.OperationalStatus == OperationalStatus.Up
                                        select nic.GetPhysicalAddress().ToString()
                                    ).FirstOrDefault(),
                                    CreatedBy = WebAuthObject.AuthenticatedUser.UN,
                                    IsSuccess = false,
                                };

                                _lotBookingLogsRepository.Create(lotBookingLogs);
                            }
                        }
                    }
                }
                    
                if (IsLotAvailable && IsLotWithoutContract)
                {
                    Customer customer = _customerRepository.GetById(WebAuthObject.AuthenticatedUser.UI);

                    String imageFileName = String.Empty;
                    String signatureFileName = String.Empty;
                    if (request.Files.Count > 0 && !isLaunchAccount)
                    {
                        //Save Government Issued ID
                        HttpPostedFile file = request.Files[0];
                        String message = String.Empty;
                        imageFileName = String.Concat("ID_", customer.User.Username);
                        String customerIdpath = System.Web.Hosting.HostingEnvironment.MapPath("~/FileStash/CustomerID/");
                        result.IsSuccessful = SaveImageToPath(file, imageFileName, customerIdpath, out message);

                        //Save Signature
                        //HttpPostedFile signatureFile;
                        //if (request.Files.Count == 1)
                        //{
                        //    signatureFile = request.Files[0];
                        //}
                        //else
                        //{
                        //    signatureFile = request.Files[1];
                        //}

                        //String message1 = String.Empty;
                        //signatureFileName = String.Concat("SIGN_", customer.User.Username);
                        //String signaturePath = System.Web.Hosting.HostingEnvironment.MapPath("~/FileStash/Signatures/");
                        //result.IsSuccessful = SaveImageToPath(signatureFile, signatureFileName, signaturePath, out message1);

                        User currentUser = _userRepository.GetById(customer.Id);
                        if (currentUser.ID_path.IsNothing())
                        {
                            currentUser.ID_path = imageFileName;
                            _userRepository.Update(currentUser);
                        }

                        if (!result.IsSuccessful)
                        {
                            result.Messages.Add(message);
                            return result;
                        }
                    }

                    PaymentTransactionHeader ModelHeader = new PaymentTransactionHeader
                    {
                        AdvancePayments = paramheader.AdvancePayments,
                        TotalAmountPaid = paramheader.TotalAmountPaid,
                        TotalDiscount = paramheader.TotalDiscount,
                        ProjectCode = paramheader.ProjectCode,
                        PaymentOption = paramheader.PaymentOption
                    };

                    var PaymentHeader = _PaymentTransactionHeaderRepository.Create(ModelHeader);

                    int NumberOfLots = LotBookingParam.Count();
                    int NumberOfLotsCreatedLotTransaction = 0;

                    SHAPaydollarSecure sha1 = new SHAPaydollarSecure();
                    AsiaPay asiaPayConfig = GetAsiaPayConfig();
                    var secureHash = sha1.generatePaymentSecureHash(asiaPayConfig.MerchantId, PaymentHeader.Id.ToString(), asiaPayConfig.CurrCode, ModelHeader.TotalAmountPaid.ToString(), asiaPayConfig.PayType, asiaPayConfig.SecureHashSecret);

                    if (PaymentHeader.IsSuccessful && PaymentHeader.Id > 0)
                    {
                        String path = HttpContext.Current.Request.Url.GetLeftPart(UriPartial.Authority);
                        #region Loop
                        foreach (var model in LotBookingParam)
                        {
                            model.EmailAddress = customer.EmailAddress;

                            Boolean isLotAvailable = await CheckLotIfAvailable(model.Lot, model.ProjectCode);
                            if (isLotAvailable)
                            {
                                string contractInfoURL = String.Format("api/Reference/GetContractInfo?lot={0}&projectCode={1}", model.Lot, model.ProjectCode);
                                //String getProspectByEmailURL = String.Format("api/Reference/GetProspectByName?email={0}&paNo={1}&projectCode={2}&firstName={3}&lastName={4}&birthdate={5}&mobileNo={6}", String.Empty, String.Empty, model.ProjectCode, customer.FirstName, customer.LastName, customer.Birthdate, customer.MobileNumber);

                                String getProspectByEmailURL = String.Format("api/Reference/GetProspectByEmail?email={0}&paNo={1}&projectCode={2}", customer.EmailAddress, String.Empty, model.ProjectCode);

                                List<ContractInfoViewModel> contractData = await APIHandler.GetPMSList<ContractInfoViewModel>(contractInfoURL);

                                #region checkContractData
                                if (contractData.IsSomething() && contractData.Any())
                                {
                                    ExistingCustomerViewModel2 prospectData = await APIHandler.GetPMSItem<ExistingCustomerViewModel2>(getProspectByEmailURL);

                                    Guid prospectId = Guid.Empty;
                                    String prospectKey = String.Empty;
                                    ContractInfoViewModel contract = contractData.FirstOrDefault();

                                    if (prospectData.IsSomething())
                                    {
                                        model.IsBuyerExisting = true;
                                        prospectId = prospectData.Id;
                                        prospectKey = prospectData.Key;
                                    }
                                    else
                                    {
                                        model.IsBuyerExisting = false;
                                    }

                                    contract.Discount = model.BillingDetails.Any() ? model.BillingDetails.FirstOrDefault().Discount : 0;

                                    PMSContractModel contractModel = SetContractModel(contract);
                                    contractModel.ProspectId = prospectId;
                                    contractModel.ProspectKey = prospectKey;

                                    var invoiceNoSeries = _appConfigRepository.GetSeriesBy("BOOKING_INVOICE_NO", model.BillingDetails.Count());

                                    foreach (var item in model.BillingDetails)
                                    {
                                        item.Id = Guid.NewGuid();
                                        item.CompositeKey = DateTime.Today.ToString("yyyyMMdd");
                                        item.InvoiceNo = SetSeriesNo("IN", invoiceNoSeries, 7);
                                        invoiceNoSeries += 1;
                                    }

                                    contractModel.Id = Guid.NewGuid();
                                    contractModel.CompositeKey = DateTime.Today.ToString("yyyyMMdd");
                                    contractModel.CreatedBy = WebAuthObject.AuthenticatedUser.UN;
                                    contractModel.CreatedDate = DateTime.Now;
                                    contractModel.LotId = ParseIdUtility.Id(model.Lot);
                                    contractModel.LotKey = ParseIdUtility.Key(model.Lot);
                                    contractModel.PaymentPlanId = ParseIdUtility.Id(model.PaymentPlan);
                                    contractModel.PaymentPlanKey = ParseIdUtility.Key(model.PaymentPlan);
                                    if (model.AgentIdKey.IsSomething())
                                    {
                                        contractModel.AgentId = ParseIdUtility.Id(model.AgentIdKey);
                                        contractModel.AgentKey = ParseIdUtility.Key(model.AgentIdKey);
                                    };
                                    //contractModel.AgentId = Guid.Parse("26B5A87D-6A27-40F8-8498-235EBA2C379C");
                                    //contractModel.AgentKey = "20170706";

                                    int referenceNoSeries = _appConfigRepository.GetSeriesBy("BOOKING_REFERENCE", 1);
                                    //int referenceNoSeries = DateTime.Now.Second;

                                    TempLotBooking tempLotBookingModel = new TempLotBooking()
                                    {
                                        ContractId = contractModel.Id,
                                        ContractKey = contractModel.CompositeKey,
                                        CreatedBy = contractModel.CreatedBy,
                                        ReferenceNo = SetSeriesNo("LB", referenceNoSeries, 7),
                                        //ReferenceNo = SetSeriesNo("TEST", referenceNoSeries, 7),
                                        TotalPriceAmount = contractModel.TotalPriceAmount,
                                        DiscountOne = contractModel.DiscountOne,
                                        DiscountTwo = contractModel.DiscountTwo,
                                        InventoryDiscount = contractModel.InventoryDiscount,
                                        LotListPrice = contractModel.LotListPrice,
                                        MCFPercent = contractModel.McfPercent,
                                        MCFReserved = contractModel.McfReserved,
                                        MCFReservedTwo = contractModel.McfReservedTwo,
                                        MCFId = contractModel.MaintenanceCareFundDetailId.Value,
                                        MCFKey = contractModel.MaintenanceCareFundDetailKey,
                                        TaxId = contractModel.TaxSetupId.Value,
                                        TaxKey = contractModel.TaxSetupKey,
                                        VATPercent = contractModel.VatPercent,
                                        VATOne = contractModel.VatAccrued,
                                        VATTwo = contractModel.VatAccruedTwo,
                                        ProspectId = prospectData.IsSomething() ? contractModel.ProspectId : Guid.Empty,
                                        ProspectKey = prospectData.IsSomething() ? contractModel.ProspectKey : null,
                                        LotId = contractModel.LotId,
                                        LotKey = contractModel.LotKey,
                                        PaymentPlanId = contractModel.PaymentPlanId,
                                        PaymentPlanKey = contractModel.PaymentPlanKey,
                                        AgentId = contractModel.AgentId.Value,
                                        AgentKey = contractModel.AgentKey,
                                        CollectorId = contractModel.CollectorDetailId,
                                        CollectorKey = contractModel.CollectorDetailKey,
                                        CustomerId = customer.Id,
                                        ProjectCode = model.ProjectCode,
                                        AdvancePayment = model.AdvancePayment,
                                        Remarks = model.Remarks,
                                        IsPayOnline = model.PaymentOption.IsSomething() && model.PaymentOption.ToLower() != "office",
                                        ExpirationDate =  isLaunchAccount ? DateTime.Now.AddDays(30) : DateTime.Now.AddMinutes(30),
                                    };

                                    tempLotBookingModel.BookingPaymentTermDetails = model.PaymentTermDetails.Select(t => new BookingPaymentTermDetail(t)).ToList();
                                    tempLotBookingModel.BookingInvoices = model.BillingDetails.Select(t => new BookingInvoice(t)).ToList();

                                    MessageResponse tempLotResponse = _tempLotBookingRepository.Create(tempLotBookingModel);

                                    //MessageResponse tempLotResponse =  new MessageResponse() { IsSuccessful = true };

                                    //Insert image based on reference number for launch account
                                    if (tempLotResponse.IsSuccessful)
                                    {
                                        if (request.Files.Count > 0 && isLaunchAccount)
                                        {
                                            HttpPostedFile file = request.Files[0];
                                            String message = String.Empty;
                                            imageFileName = String.Concat(tempLotBookingModel.ReferenceNo);
                                            String customerIdpath = System.Web.Hosting.HostingEnvironment.MapPath("~/FileStash/CustomerID/");

                                            result.IsSuccessful = SaveImageToPath(file, imageFileName, customerIdpath, out message);

                                            User currentUser = _userRepository.GetById(customer.Id);
                                            if (currentUser.ID_path.IsNothing())
                                            {
                                                currentUser.ID_path = imageFileName;
                                                _userRepository.Update(currentUser);
                                            }

                                            if (!result.IsSuccessful)
                                            {
                                                result.Messages.Add(message);
                                                return result;
                                            }
                                        }

                                        if (!isLaunchAccount)
                                        {
                                            LotBookingLogs lotBookingLogs = new LotBookingLogs()
                                            {
                                                LotId = ParseIdUtility.Id(model.Lot).ToString(),
                                                LotKey = ParseIdUtility.Key(model.Lot),
                                                ProjectCode = model.ProjectCode,
                                                Subject = "Customer Portal Temp Lot Booking Successful " + "(" + model.PaymentOption.ToUpper() + ")",
                                                Detail = "The lot with ID: " + ParseIdUtility.Id(model.Lot) + " and CompositeKey: " + ParseIdUtility.Key(model.Lot) + " has been temporarily booked on " + DateTime.Now,
                                                Browser = "Chrome",
                                                Device = "Desktop",
                                                HostName = Dns.GetHostName(),
                                                IpAddress = Dns.GetHostByName(Dns.GetHostName()).AddressList[0].ToString(),
                                                MacAddress = (
                                                    from nic in NetworkInterface.GetAllNetworkInterfaces()
                                                    where nic.OperationalStatus == OperationalStatus.Up
                                                    select nic.GetPhysicalAddress().ToString()
                                                ).FirstOrDefault(),
                                                CreatedBy = WebAuthObject.AuthenticatedUser.UN,
                                                IsSuccess = true,
                                            };

                                            _lotBookingLogsRepository.Create(lotBookingLogs);

                                            LogUtility.WriteLog(LogUtility.Types.Activity, "Customer Portal Temp Lot Booking Successful", "The lot with ID: " + ParseIdUtility.Id(model.Lot) + " and CompositeKey: " + ParseIdUtility.Key(model.Lot) + " has been temporarily booked on " + DateTime.Now + ".");

                                        }

                                        int UserId = WebAuthObject.AuthenticatedUser.UI;
                                        List<CartDetails> CartDetailsLists = _CartDetailsRepository.GetBySiteUsername(paramheader.ProjectCode, UserId).ToList();

                                        switch (model.PaymentOption)
                                        {
                                            case "Pesopay":

                                                ////Asiapay test account
                                                //if (!WebAuthObject.IsProductionStage)
                                                //{
                                                //    asiaPayConfig.MerchantId = "18071858";
                                                //    asiaPayConfig.SecureHashSecret = "ZCEqLB5QhmFADwx2pERKEUAr2t7UPbrA";
                                                //}

                                                PaymentTransaction paymentTransaction = new PaymentTransaction()
                                                {
                                                    MerchantId = asiaPayConfig.MerchantId,
                                                    OrderRef = tempLotBookingModel.ReferenceNo,
                                                    //Amount = tempLotBookingModel.BookingPaymentTermDetails.ToList().OrderBy(t => t.DisplayOrder).ThenBy(t => t.StartDate).FirstOrDefault().Amount + model.AdvancePayment,
                                                    Amount = tempLotBookingModel.BookingInvoices.ToList().OrderBy(t => t.DueDate).FirstOrDefault().Amount + model.AdvancePayment,

                                                    CurrCode = asiaPayConfig.CurrCode,
                                                    MPSMode = asiaPayConfig.MPSMode,
                                                    PayType = asiaPayConfig.PayType,
                                                    Language = asiaPayConfig.Language,
                                                    PayMethod = asiaPayConfig.PayMethod,
                                                    TempLotBookingId = tempLotResponse.Id,
                                                    PaymentTransactionHeaderId = PaymentHeader.Id,
                                                    ProjectCode = model.ProjectCode,
                                                    Remarks = "NetCom is " + model.VoucherDiscount,
                                                    AgentIdKey = model.ProjectCode == "ZM4" ? model.AgentIdKey.ToUpper() : null,
                                                    AgentFullName = model.AgentFullName,
                                                    LotDescription = model.LotDescription,
                                                    Address = model.Address,
                                                };

                                                var hasDecimalPlace = (paymentTransaction.Amount - Math.Round(paymentTransaction.Amount) != 0);
                                                if (hasDecimalPlace)
                                                {
                                                    paymentTransaction.Amount = paymentTransaction.Amount.ToString("0.00").AsDecimal();
                                                    paymentTransaction.SecureHash = secureHash;
                                                }
                                                else
                                                {
                                                    paymentTransaction.SecureHash = secureHash;

                                                }

                                                paymentTransaction.PaymentFromId = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_LOT_BOOKING").Id;
                                                paymentTransaction.PaymentOptionId = _referenceRepository.GetByReferenceCode("PAYMENT_OPTIONS_PESOPAY").Id;


                                                MessageResponse paymentTransactionResponse = CreatePaymentTransaction(paymentTransaction);
                                                result.IsSuccessful = paymentTransactionResponse.IsSuccessful;

                                                if (paymentTransactionResponse.IsSuccessful)
                                                {
                                                    NumberOfLotsCreatedLotTransaction++;
                                                }
                                                else
                                                {
                                                    result.Messages.AddRange(paymentTransactionResponse.Messages);
                                                }

                                                //Update Expiration date and insert temp lot booking ID on temp lot transaction
                                                if (CartDetailsLists.IsSomething())
                                                {
                                                    foreach (var item in CartDetailsLists)
                                                    {
                                                        TempLotBooking tempLotBooking = _tempLotBookingRepository.GetById(tempLotResponse.Id);
                                                        TempLotTransaction tempLotTransaction = _tempLotTransactionRepository.GetById(item.TempLotTransactionId);

                                                        if (tempLotBooking.LotId == tempLotTransaction.LotId && tempLotBooking.ProjectCode == tempLotTransaction.ProjectCode)
                                                        {
                                                            tempLotTransaction.ExpirationDate = tempLotBookingModel.ExpirationDate;
                                                            tempLotTransaction.TempLotBookingId = tempLotBookingModel.Id;
                                                            _tempLotTransactionRepository.Update(tempLotTransaction);
                                                        }
                                                    }
                                                }

                                                break;

                                            case "Paypal":
                                                //prodpaypal

                                                PaymentTransaction paypalPaymentTransaction = new PaymentTransaction()
                                                {
                                                    OrderRef = tempLotBookingModel.ReferenceNo,
                                                    Amount = tempLotBookingModel.BookingPaymentTermDetails.ToList().OrderBy(t => t.DisplayOrder).ThenBy(t => t.StartDate).FirstOrDefault().Amount + model.AdvancePayment,
                                                    TempLotBookingId = tempLotResponse.Id,
                                                    Email = model.EmailAddress,
                                                    PaymentTransactionHeaderId = PaymentHeader.Id,
                                                    ProjectCode = model.ProjectCode,
                                                    CurrCode = "PHP",
                                                    Remarks = "NetCom is " + model.VoucherDiscount,
                                                    AgentIdKey = model.ProjectCode == "ZM4" ? model.AgentIdKey.ToUpper() : null,
                                                    AgentFullName = model.AgentFullName,
                                                    LotDescription = model.LotDescription,
                                                    Address = model.Address,

                                                };

                                                paypalPaymentTransaction.PaymentFromId = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_LOT_BOOKING").Id;
                                                paypalPaymentTransaction.PaymentOptionId = _referenceRepository.GetByReferenceCode("PAYMENT_OPTIONS_PAYPAL").Id;

                                                MessageResponse Paypal_paymentTransactionResponse = CreatePaymentTransaction(paypalPaymentTransaction);
                                                result.IsSuccessful = Paypal_paymentTransactionResponse.IsSuccessful;
                                                if (Paypal_paymentTransactionResponse.IsSuccessful)
                                                {
                                                    NumberOfLotsCreatedLotTransaction++;
                                                }
                                                else
                                                {
                                                    result.Messages.AddRange(Paypal_paymentTransactionResponse.Messages);
                                                }

                                                //Update Expiration date and insert temp lot booking ID on temp lot transaction
                                                if (CartDetailsLists.IsSomething())
                                                {
                                                    foreach (var item in CartDetailsLists)
                                                    {
                                                        TempLotBooking tempLotBooking = _tempLotBookingRepository.GetById(tempLotResponse.Id);
                                                        TempLotTransaction tempLotTransaction = _tempLotTransactionRepository.GetById(item.TempLotTransactionId);

                                                        if (tempLotBooking.LotId == tempLotTransaction.LotId && tempLotBooking.ProjectCode == tempLotTransaction.ProjectCode)
                                                        {
                                                            tempLotTransaction.ExpirationDate = tempLotBookingModel.ExpirationDate;
                                                            tempLotTransaction.TempLotBookingId = tempLotBookingModel.Id;
                                                            _tempLotTransactionRepository.Update(tempLotTransaction);
                                                        }
                                                    }
                                                }


                                                break;

                                            case "Dragonpay":

                                                Dragonpay dragonPayConfig = GetDragonpayConfig();
                                                PaymentTransaction dragonpayPaymentTransaction = new PaymentTransaction()
                                                {
                                                    MerchantId = dragonPayConfig.MerchantId,
                                                    OrderRef = tempLotBookingModel.ReferenceNo,
                                                    //Amount = tempLotBookingModel.BookingPaymentTermDetails.ToList().OrderBy(t => t.DisplayOrder).ThenBy(t => t.StartDate).FirstOrDefault().Amount + model.AdvancePayment,
                                                    Amount = tempLotBookingModel.BookingInvoices.ToList().OrderBy(t => t.DueDate).FirstOrDefault().Amount + model.AdvancePayment,
                                                    CurrCode = dragonPayConfig.Ccy,
                                                    Email = model.EmailAddress,
                                                    TempLotBookingId = tempLotResponse.Id,
                                                    PaymentTransactionHeaderId = PaymentHeader.Id,
                                                    ProjectCode = model.ProjectCode,
                                                    Remarks = "NetCom is " + model.VoucherDiscount,
                                                    AgentIdKey = model.ProjectCode == "ZM4" ? model.AgentIdKey.ToUpper() : null,
                                                    AgentFullName = model.AgentFullName,
                                                    LotDescription = model.LotDescription,
                                                    Address = model.Address,
                                                };

                                                var hasDragonpayDecimalPlace = (dragonpayPaymentTransaction.Amount - Math.Round(dragonpayPaymentTransaction.Amount) != 0);
                                                if (hasDragonpayDecimalPlace)
                                                {
                                                    dragonpayPaymentTransaction.Amount = dragonpayPaymentTransaction.Amount.ToString("0.00").AsDecimal();
                                                    //dragonpayPaymentTransaction.SecureHash = secureHash;
                                                }
                                                else
                                                {
                                                    //paymentTransaction.SecureHash = secureHash;

                                                }

                                                dragonpayPaymentTransaction.PaymentFromId = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_LOT_BOOKING").Id;
                                                dragonpayPaymentTransaction.PaymentOptionId = _referenceRepository.GetByReferenceCode("PAYMENT_OPTIONS_DRAGONPAY").Id;


                                                MessageResponse dragonpayPaymentTransactionResponse = CreatePaymentTransaction(dragonpayPaymentTransaction);
                                                result.IsSuccessful = dragonpayPaymentTransactionResponse.IsSuccessful;

                                                if (dragonpayPaymentTransactionResponse.IsSuccessful)
                                                {
                                                    NumberOfLotsCreatedLotTransaction++;
                                                }
                                                else
                                                {
                                                    result.Messages.AddRange(dragonpayPaymentTransactionResponse.Messages);
                                                }

                                                //Update Expiration date and insert temp lot booking ID on temp lot transaction
                                                if (CartDetailsLists.IsSomething())
                                                {
                                                    foreach (var item in CartDetailsLists)
                                                    {
                                                        TempLotBooking tempLotBooking = _tempLotBookingRepository.GetById(tempLotResponse.Id);
                                                        TempLotTransaction tempLotTransaction = _tempLotTransactionRepository.GetById(item.TempLotTransactionId);

                                                        if (tempLotBooking.LotId == tempLotTransaction.LotId && tempLotBooking.ProjectCode == tempLotTransaction.ProjectCode)
                                                        {
                                                            tempLotTransaction.ExpirationDate = tempLotBookingModel.ExpirationDate;
                                                            tempLotTransaction.TempLotBookingId = tempLotBookingModel.Id;
                                                            _tempLotTransactionRepository.Update(tempLotTransaction);
                                                        }
                                                    }
                                                }

                                                break;

                                            case "OFFICE":
                                                //Create payment transaction
                                                PaymentTransaction officePaymentTransaction = new PaymentTransaction()
                                                {
                                                    MerchantId = "OFFICE",
                                                    OrderRef = tempLotBookingModel.ReferenceNo,
                                                    Amount = tempLotBookingModel.BookingInvoices.ToList().OrderBy(t => t.DueDate).FirstOrDefault().Amount + model.AdvancePayment,
                                                    TempLotBookingId = tempLotResponse.Id,
                                                    Email = model.EmailAddress,
                                                    PaymentTransactionHeaderId = PaymentHeader.Id,
                                                    ProjectCode = model.ProjectCode,
                                                    CurrCode = "PHP",
                                                    Remarks = "NetCom is " + model.VoucherDiscount,
                                                    AgentIdKey = model.ProjectCode == "ZM4" ? model.AgentIdKey.ToUpper() : null,
                                                    AgentFullName = model.AgentFullName,
                                                    LotDescription = model.LotDescription,
                                                    Address = model.Address,
                                                };

                                                officePaymentTransaction.PaymentFromId = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_LOT_BOOKING").Id;
                                                officePaymentTransaction.PaymentOptionId = _referenceRepository.GetByReferenceCode("PAYMENT_OPTIONS_OFFICE").Id;

                                                MessageResponse officePaymentTransactionResponse = CreatePaymentTransaction(officePaymentTransaction);

                                                if (officePaymentTransactionResponse.IsSuccessful)
                                                {
                                                    NumberOfLotsCreatedLotTransaction++;

                                                    result.IsSuccessful = tempLotResponse.IsSuccessful;
                                                    result.OrderRef = tempLotBookingModel.ReferenceNo;

                                                    //Update the lot status from PSCloud 
                                                    String updateLotStatusURL = "api/Reference/UpdateLotStatusOnline";
                                                    UpdateLotStatusModel updateLot = new UpdateLotStatusModel()
                                                    {
                                                        Id = tempLotBookingModel.LotId,
                                                        Key = tempLotBookingModel.LotKey,
                                                        ProjectCode = tempLotBookingModel.ProjectCode,
                                                        StatusCode = "LOT_STATUS_A",
                                                        Remarks = "Reserved on Customer Portal"
                                                    };

                                                    await APIHandler.PostToPMS<UpdateLotStatusModel>(updateLotStatusURL, updateLot);

                                                    //Update Expiration date and insert temp lot booking ID on temp lot transaction
                                                    if (CartDetailsLists.IsSomething())
                                                    {
                                                        foreach (var item in CartDetailsLists)
                                                        {
                                                            TempLotBooking tempLotBooking = _tempLotBookingRepository.GetById(tempLotResponse.Id);
                                                            TempLotTransaction tempLotTransaction = _tempLotTransactionRepository.GetById(item.TempLotTransactionId);

                                                            if (tempLotBooking.LotId == tempLotTransaction.LotId && tempLotBooking.ProjectCode == tempLotTransaction.ProjectCode)
                                                            {
                                                                tempLotTransaction.ExpirationDate = tempLotBookingModel.ExpirationDate;
                                                                tempLotTransaction.TempLotBookingId = tempLotBookingModel.Id;
                                                                _tempLotTransactionRepository.Update(tempLotTransaction);
                                                            }
                                                        }
                                                    }
                                                }
                                                else
                                                {
                                                    result.Messages.AddRange(officePaymentTransactionResponse.Messages);
                                                }

                                                break;
                                        }

                                    }
                                }
                                #endregion
                            }
                            else
                            {
                                result.IsSuccessful = false;
                                result.Messages.Add("Lot is not available.");
                            }
                        }
                        #endregion endLoop

                        //Remove items from cart
                        int userId = WebAuthObject.AuthenticatedUser.UI;
                        List<CartDetails> CartDetailsList = _CartDetailsRepository.GetBySiteUsername(paramheader.ProjectCode, userId).ToList();
                        if (CartDetailsList.IsSomething())
                        {
                            foreach (var cartDetails in CartDetailsList)
                            {
                                cartDetails.IsFinished = true;
                                _CartDetailsRepository.Update(cartDetails);

                                TempLotTransaction tempLotData = _tempLotTransactionRepository.GetById(cartDetails.TempLotTransactionId);

                                if (tempLotData.IsSomething())
                                {
                                    tempLotData.IsDeleted = true;
                                    _tempLotTransactionRepository.Update(tempLotData);
                                }
                            }
                        }


                        if (NumberOfLots == NumberOfLotsCreatedLotTransaction)
                        {
                            if (paramheader.PaymentOption == "Paypal")
                            {
                                result.OrderRef = ModelHeader.Id.ToString();
                                result.Amount = ModelHeader.TotalAmountPaid;
                                result.SuccessURL = String.Format("{0}/Payment/BookingSuccess", path);
                                result.CancelURL = String.Format("{0}/Payment/BookingCancelled", path);
                                result.FailURL = String.Format("{0}/Payment/BookingFailed", path);
                            }
                            else
                            {

                                result.MerchantId = asiaPayConfig.MerchantId;
                                result.OrderRef = ModelHeader.Id.ToString();
                                result.Amount = ModelHeader.TotalAmountPaid;
                                result.CurrCode = asiaPayConfig.CurrCode;
                                result.MPSMode = asiaPayConfig.MPSMode;
                                result.PayType = asiaPayConfig.PayType;
                                result.Language = asiaPayConfig.Language;
                                result.PayMethod = asiaPayConfig.PayMethod;
                                result.SecureHash = secureHash;
                                result.SuccessURL = String.Format("{0}/Payment/BookingSuccess", path);
                                result.CancelURL = String.Format("{0}/Payment/BookingCancelled", path);
                                result.FailURL = String.Format("{0}/Payment/BookingFailed?Ref=" + ModelHeader.Id.ToString(), path);
                            }
                        }
                    }
                }
                else
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("The system has detected that a lot you booked is not available. Please contact our office immediately.");
                    LogUtility.WriteLog(LogUtility.Types.Activity, "Customer Portal Temp Lot Booking Failed", "The transaction made by "+WebAuthObject.AuthenticatedUser.UN+" has been failed to be temporarily booked on " + DateTime.Now + ".");

                }

            }
            catch (Exception e)
            {
                result.Messages.Add(e.Message);
            }
            return result;
        }

        public async Task<PaymentResponse> CreateTempBooking([FromBody] LotBookingParam model)
        {
            PaymentResponse result = new PaymentResponse();
            try
            {
                Boolean isLotAvailable = await CheckLotIfAvailable(model.Lot, model.ProjectCode);

                if (isLotAvailable)
                {
                    Customer customer = _customerRepository.GetById(WebAuthObject.AuthenticatedUser.UI);

                    string contractInfoURL = String.Format("api/Reference/GetContractInfo?lot={0}&projectCode={1}", model.Lot, model.ProjectCode);

                    //string getProspectByEmailURL = String.Format("api/Reference/GetProspectByEmail?email={0}&paNo={1}&projectCode={2}", customer.EmailAddress, String.Empty, model.ProjectCode);
                    String getProspectByEmailURL = String.Format("api/Reference/GetProspectByName?email={0}&paNo={1}&projectCode={2}&firstName={3}&lastName={4}&birthdate={5}&mobileNo={6}", String.Empty, String.Empty, model.ProjectCode, customer.FirstName, customer.LastName, customer.Birthdate, customer.MobileNumber);
                    List<ContractInfoViewModel> contractData = await APIHandler.GetPMSList<ContractInfoViewModel>(contractInfoURL);

                    if (contractData.IsSomething() && contractData.Any())
                    {
                        ExistingCustomerViewModel prospectData = await APIHandler.GetPMSItem<ExistingCustomerViewModel>(getProspectByEmailURL);

                        Guid prospectId = Guid.Empty;
                        String prospectKey = String.Empty;
                        ContractInfoViewModel contract = contractData.FirstOrDefault();

                        if (prospectData.IsSomething())
                        {
                            model.IsBuyerExisting = true;
                            prospectId = prospectData.Id;
                            prospectKey = prospectData.Key;
                        }
                        else
                        {
                            model.IsBuyerExisting = false;
                        }

                        contract.Discount = model.BillingDetails.Any() ? model.BillingDetails.FirstOrDefault().Discount : 0;

                        PMSContractModel contractModel = SetContractModel(contract);
                        contractModel.ProspectId = prospectId;
                        contractModel.ProspectKey = prospectKey;

                        var invoiceNoSeries = _appConfigRepository.GetSeriesBy("BOOKING_INVOICE_NO", model.BillingDetails.Count());

                        foreach (var item in model.BillingDetails)
                        {
                            item.Id = Guid.NewGuid();
                            item.CompositeKey = DateTime.Today.ToString("yyyyMMdd");
                            item.InvoiceNo = SetSeriesNo("IN", invoiceNoSeries, 7);
                            invoiceNoSeries += 1;
                        }

                        contractModel.Id = Guid.NewGuid();
                        contractModel.CompositeKey = DateTime.Today.ToString("yyyyMMdd");
                        contractModel.CreatedBy = WebAuthObject.AuthenticatedUser.UN;
                        contractModel.CreatedDate = DateTime.Now;
                        contractModel.LotId = ParseIdUtility.Id(model.Lot);
                        contractModel.LotKey = ParseIdUtility.Key(model.Lot);
                        contractModel.PaymentPlanId = ParseIdUtility.Id(model.PaymentPlan);
                        contractModel.PaymentPlanKey = ParseIdUtility.Key(model.PaymentPlan);
                        if (model.AgentIdKey.IsSomething())
                        {
                            contractModel.AgentId = ParseIdUtility.Id(model.AgentIdKey);
                            contractModel.AgentKey = ParseIdUtility.Key(model.AgentIdKey);
                        };
                        //contractModel.AgentId = Guid.Parse("26B5A87D-6A27-40F8-8498-235EBA2C379C");
                        //contractModel.AgentKey = "20170706";


                        int referenceNoSeries = _appConfigRepository.GetSeriesBy("BOOKING_REFERENCE", 1);
                        //int referenceNoSeries = DateTime.Now.Second;

                        TempLotBooking tempLotBookingModel = new TempLotBooking()
                        {
                            ContractId = contractModel.Id,
                            ContractKey = contractModel.CompositeKey,
                            CreatedBy = contractModel.CreatedBy,
                            ReferenceNo = SetSeriesNo("LB", referenceNoSeries, 7),
                            //ReferenceNo = SetSeriesNo("TEST", referenceNoSeries, 7),
                            TotalPriceAmount = contractModel.TotalPriceAmount,
                            DiscountOne = contractModel.DiscountOne,
                            DiscountTwo = contractModel.DiscountTwo,
                            InventoryDiscount = contractModel.InventoryDiscount,
                            LotListPrice = contractModel.LotListPrice,
                            MCFPercent = contractModel.McfPercent,
                            MCFReserved = contractModel.McfReserved,
                            MCFReservedTwo = contractModel.McfReservedTwo,
                            MCFId = contractModel.MaintenanceCareFundDetailId.Value,
                            MCFKey = contractModel.MaintenanceCareFundDetailKey,
                            TaxId = contractModel.TaxSetupId.Value,
                            TaxKey = contractModel.TaxSetupKey,
                            VATPercent = contractModel.VatPercent,
                            VATOne = contractModel.VatAccrued,
                            VATTwo = contractModel.VatAccruedTwo,
                            ProspectId = prospectData.IsSomething() ? contractModel.ProspectId : Guid.Empty,
                            ProspectKey = prospectData.IsSomething() ? contractModel.ProspectKey : null,
                            LotId = contractModel.LotId,
                            LotKey = contractModel.LotKey,
                            PaymentPlanId = contractModel.PaymentPlanId,
                            PaymentPlanKey = contractModel.PaymentPlanKey,
                            AgentId = contractModel.AgentId.Value,
                            AgentKey = contractModel.AgentKey,
                            CollectorId = contractModel.CollectorDetailId,
                            CollectorKey = contractModel.CollectorDetailKey,
                            CustomerId = customer.Id,
                            ProjectCode = model.ProjectCode,
                            AdvancePayment = model.AdvancePayment,
                            Remarks = model.Remarks,
                            IsPayOnline = model.PaymentOption.IsSomething() && model.PaymentOption.ToLower() != "office"
                        };

                        tempLotBookingModel.BookingPaymentTermDetails = model.PaymentTermDetails.Select(t => new BookingPaymentTermDetail(t)).ToList();
                        tempLotBookingModel.BookingInvoices = model.BillingDetails.Select(t => new BookingInvoice(t)).ToList();

                        MessageResponse tempLotResponse = _tempLotBookingRepository.Create(tempLotBookingModel);
                        //MessageResponse tempLotResponse =  new MessageResponse() { IsSuccessful = true };



                        String path = HttpContext.Current.Request.Url.GetLeftPart(UriPartial.Authority);

                        if (tempLotResponse.IsSuccessful)
                        {

                            #region Set Payment Transaction

                            switch (model.PaymentOption)
                            {
                                #region PESOPAY
                                case "Pesopay":
                                    AsiaPay asiaPayConfig = GetAsiaPayConfig();

                                    SHAPaydollarSecure sha1 = new SHAPaydollarSecure();

                                    ////Asiapay test account
                                    //if (!WebAuthObject.IsProductionStage)
                                    //{
                                    //    asiaPayConfig.MerchantId = "18071858";
                                    //    asiaPayConfig.SecureHashSecret = "ZCEqLB5QhmFADwx2pERKEUAr2t7UPbrA";
                                    //}


                                    PaymentTransaction paymentTransaction = new PaymentTransaction()
                                    {
                                        MerchantId = asiaPayConfig.MerchantId,
                                        OrderRef = tempLotBookingModel.ReferenceNo,
                                        //Amount = tempLotBookingModel.BookingPaymentTermDetails.ToList().OrderBy(t => t.DisplayOrder).ThenBy(t => t.StartDate).FirstOrDefault().Amount + model.AdvancePayment,
                                        Amount = tempLotBookingModel.BookingInvoices.ToList().OrderBy(t => t.DueDate).FirstOrDefault().Amount + model.AdvancePayment,

                                        CurrCode = asiaPayConfig.CurrCode,
                                        MPSMode = asiaPayConfig.MPSMode,
                                        PayType = asiaPayConfig.PayType,
                                        Language = asiaPayConfig.Language,
                                        PayMethod = asiaPayConfig.PayMethod,
                                        TempLotBookingId = tempLotResponse.Id
                                    };

                                    var hasDecimalPlace = (paymentTransaction.Amount - Math.Round(paymentTransaction.Amount) != 0);
                                    if (hasDecimalPlace)
                                    {
                                        paymentTransaction.Amount = paymentTransaction.Amount.ToString("0.00").AsDecimal();
                                        var amount = paymentTransaction.Amount.ToString();
                                        paymentTransaction.SecureHash = sha1.generatePaymentSecureHash(paymentTransaction.MerchantId, paymentTransaction.OrderRef, paymentTransaction.CurrCode, amount, paymentTransaction.PayType, asiaPayConfig.SecureHashSecret);
                                    }
                                    else
                                    {
                                        var amount = paymentTransaction.Amount.ToString();
                                        paymentTransaction.SecureHash = sha1.generatePaymentSecureHash(paymentTransaction.MerchantId, paymentTransaction.OrderRef, paymentTransaction.CurrCode, amount, paymentTransaction.PayType, asiaPayConfig.SecureHashSecret);

                                    }

                                    paymentTransaction.PaymentFromId = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_LOT_BOOKING").Id;
                                    paymentTransaction.PaymentOptionId = _referenceRepository.GetByReferenceCode("PAYMENT_OPTIONS_PESOPAY").Id;


                                    MessageResponse paymentTransactionResponse = CreatePaymentTransaction(paymentTransaction);
                                    result.IsSuccessful = paymentTransactionResponse.IsSuccessful;
                                    if (paymentTransactionResponse.IsSuccessful)
                                    {
                                        result.MerchantId = paymentTransaction.MerchantId;
                                        result.OrderRef = paymentTransaction.OrderRef;
                                        result.Amount = paymentTransaction.Amount;
                                        result.CurrCode = paymentTransaction.CurrCode;
                                        result.MPSMode = paymentTransaction.MPSMode;
                                        result.PayType = paymentTransaction.PayType;
                                        result.Language = paymentTransaction.Language;
                                        result.PayMethod = paymentTransaction.PayMethod;
                                        result.SecureHash = paymentTransaction.SecureHash;
                                        result.SuccessURL = String.Format("{0}/Payment/BookingSuccess", path);
                                        result.CancelURL = String.Format("{0}/Payment/BookingCancelled", path);
                                        result.FailURL = String.Format("{0}/Payment/BookingFailed", path);
                                    }
                                    else
                                    {
                                        result.Messages.AddRange(paymentTransactionResponse.Messages);
                                    }
                                    break;
                                #endregion
                                #region PAYPAL
                                case "Paypal":

                                    PaymentTransaction paypalPaymentTransaction = new PaymentTransaction()
                                    {
                                        OrderRef = tempLotBookingModel.ReferenceNo,
                                        Amount = tempLotBookingModel.BookingPaymentTermDetails.ToList().OrderBy(t => t.DisplayOrder).ThenBy(t => t.StartDate).FirstOrDefault().Amount + model.AdvancePayment,
                                        TempLotBookingId = tempLotBookingModel.Id,
                                        Email = model.EmailAddress,
                                        ProjectCode = model.ProjectCode,
                                        CurrCode = "PHP"

                                    };

                                    paypalPaymentTransaction.PaymentFromId = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_LOT_BOOKING").Id;
                                    paypalPaymentTransaction.PaymentOptionId = _referenceRepository.GetByReferenceCode("PAYMENT_OPTIONS_PAYPAL").Id;

                                    MessageResponse Paypal_paymentTransactionResponse = CreatePaymentTransaction(paypalPaymentTransaction);
                                    result.IsSuccessful = Paypal_paymentTransactionResponse.IsSuccessful;
                                    if (Paypal_paymentTransactionResponse.IsSuccessful)
                                    {
                                        result.OrderRef = paypalPaymentTransaction.OrderRef;
                                        result.Amount = paypalPaymentTransaction.Amount;
                                        //result.SuccessURL = String.Format("{0}/Payment/BookingSuccess", path);
                                        //result.CancelURL = String.Format("{0}/Payment/BookingCancelled", path);
                                        //result.FailURL = String.Format("{0}/Payment/BookingFailed", path);
                                    }
                                    else
                                    {
                                        result.Messages.AddRange(Paypal_paymentTransactionResponse.Messages);
                                    }
                                    break;

                                #endregion
                                #region DRAGONPAY
                                case "Dragonpay":
                                    Dragonpay dragonPayConfig = GetDragonpayConfig();

                                    PaymentTransaction paymentDragonpayTransaction = new PaymentTransaction()
                                    {
                                        MerchantId = dragonPayConfig.MerchantId,
                                        OrderRef = tempLotBookingModel.ReferenceNo,
                                        Amount = tempLotBookingModel.BookingPaymentTermDetails.ToList().OrderBy(t => t.DisplayOrder).ThenBy(t => t.StartDate).FirstOrDefault().Amount + model.AdvancePayment,
                                        CurrCode = dragonPayConfig.Ccy,
                                        Email = model.EmailAddress,
                                        TempLotBookingId = tempLotResponse.Id
                                    };

                                    paymentDragonpayTransaction.PaymentFromId = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_LOT_BOOKING").Id;
                                    paymentDragonpayTransaction.PaymentOptionId = _referenceRepository.GetByReferenceCode("PAYMENT_OPTIONS_DRAGONPAY").Id;

                                    MessageResponse paymentDragonpayTransactionResponse = CreatePaymentTransaction(paymentDragonpayTransaction);
                                    result.IsSuccessful = paymentDragonpayTransactionResponse.IsSuccessful;
                                    if (paymentDragonpayTransactionResponse.IsSuccessful)
                                    {
                                        result.MerchantId = paymentDragonpayTransaction.MerchantId;
                                        result.OrderRef = paymentDragonpayTransaction.OrderRef;
                                        result.Amount = paymentDragonpayTransaction.Amount;
                                        result.CurrCode = paymentDragonpayTransaction.CurrCode;
                                        result.EmailAddress = paymentDragonpayTransaction.Email;
                                    }
                                    else
                                    {
                                        result.Messages.AddRange(paymentDragonpayTransactionResponse.Messages);
                                    }
                                    break;
                                case "OFFICE":
                                    result.IsSuccessful = tempLotResponse.IsSuccessful;
                                    result.OrderRef = tempLotBookingModel.ReferenceNo;

                                    String updateLotStatusURL = "api/Reference/UpdateLotStatusOnline";
                                    UpdateLotStatusModel updateLot = new UpdateLotStatusModel()
                                    {
                                        Id = tempLotBookingModel.LotId,
                                        Key = tempLotBookingModel.LotKey,
                                        ProjectCode = tempLotBookingModel.ProjectCode,
                                        StatusCode = "LOT_STATUS_BO"
                                    };

                                    await APIHandler.PostToPMS<UpdateLotStatusModel>(updateLotStatusURL, updateLot);

                                    break;
                                    #endregion
                            }

                            #endregion
                        }
                        else
                        {
                            result.IsSuccessful = tempLotResponse.IsSuccessful;
                            result.Messages.AddRange(tempLotResponse.Messages);
                        }
                    }





                }
                else
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Lot is not available.");
                }


            }
            catch (Exception ex)
            {
                result.Messages.Add(ex.Message);
                result.IsSuccessful = false;
            }



            return result;
        }

        #endregion

        #region Temp Transaction

        [HttpGet]
        public PendingTransactionViewModel CheckIfAddedToCart(String ProjectCode, Guid LotId, String LotKey)
        {
            PendingTransactionViewModel result = new PendingTransactionViewModel();
            MessageResponse tempLotTransaction = _tempLotTransactionRepository.CheckIfAddedToCart(ProjectCode, LotId, LotKey);
            if (tempLotTransaction.IsSuccessful)
            {
                result.IsValid = true;
            }
            else
            {
                result.IsValid = false;
            }

            return result;
        }

        [HttpGet]
        public async Task<PendingTransactionViewModel> CheckTempTransaction(String lot, String projectCode)
        {
            PendingTransactionViewModel result = new PendingTransactionViewModel();
            Boolean isLotAvailable = await CheckLotIfAvailable(lot, projectCode);

            if (isLotAvailable)
            {
                result = _tempLotTransactionRepository.CheckIfHasPendingTransaction(lot, projectCode, WebAuthObject.AuthenticatedUser.UI);
            }
            else
            {
                result.IsValid = false;
                result.Messages.Add("Lot is not available.");
            }

            return result;
        }

        public async Task<MessageResponse> LotBlockOff([FromBody] LotBookingParam model)
        {
            MessageResponse result = new MessageResponse();

            string userName = "customerportal";
            string remarks = "Sales Admin Lot Block Off from Site Map Tagging";
            User userList = _userRepository.GetByUsername(userName);

            try
            {
                PendingTransactionViewModel checking = new PendingTransactionViewModel();

                checking = await CheckLotBlockOffTempTransaction(model.Lot, model.ProjectCode, userList.Id);
                if (checking.IsValid)
                {
                    if (checking.ExpirationDate.HasValue)
                    {
                        TempLotTransaction tempLotTransaction = _tempLotTransactionRepository.GetById(checking.Id);
                        tempLotTransaction.ExpirationDate = DateTime.Now.AddYears(1);

                        result = _tempLotTransactionRepository.Update(tempLotTransaction);

                        if (result.IsSuccessful)
                        {
                            result.IsSuccessful = true;
                            result.Messages.Add("Lot was successfully blocked.");
                        }
                    }
                    else
                    {
                        TempLotTransaction tempLotTransaction = new TempLotTransaction()
                        {
                            ExpirationDate = DateTime.Now.AddYears(1),
                            LotId = ParseIdUtility.Id(model.Lot),
                            LotKey = ParseIdUtility.Key(model.Lot),
                            UserId = userList.Id,
                            ProjectCode = model.ProjectCode,
                            CreatedBy = userList.Username,
                            Remarks = remarks
                        };

                        result = _tempLotTransactionRepository.Create(tempLotTransaction);

                        if (result.IsSuccessful)
                        {
                            result.IsSuccessful = true;
                            result.Messages.Add("Lot was successfully blocked.");
                        }
                    }
                }
                else
                {
                    result.IsSuccessful = false;
                    result.Messages = checking.Messages;
                }
            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                result.Messages.Add(ex.Message);
                LogUtility.WriteLog(LogUtility.Types.Exception, "Lot Block Off Create Temp Lot Transaction", ex.Message);
            }

            return result;
        }

        [HttpGet]
        public async Task<PendingTransactionViewModel> CheckLotBlockOffTempTransaction(String lot, String projectCode, int userId)
        {
            PendingTransactionViewModel result = new PendingTransactionViewModel();
            Boolean isLotAvailable = await CheckLotIfAvailable(lot, projectCode);

            if (isLotAvailable)
            {
                result = _tempLotTransactionRepository.CheckIfHasPendingTransaction(lot, projectCode, userId);
            }
            else
            {
                result.IsValid = false;
                result.Messages.Add("This lot is not available on PSCloud.");
            }

            return result;
        }

        public async Task<MessageResponse> CreateTempTransaction([FromBody] LotBookingParam model)
        {
            MessageResponse result = new MessageResponse();

            try
            {
                PendingTransactionViewModel checking = new PendingTransactionViewModel();

                checking = await CheckTempTransaction(model.Lot, model.ProjectCode);

                if (checking.IsValid)
                {
                    if (checking.ExpirationDate.HasValue)
                    {
                        TempLotTransaction tempLotTransaction = _tempLotTransactionRepository.GetById(checking.Id);
                        tempLotTransaction.ExpirationDate = DateTime.Now.AddMinutes(30);
                        if (WebAuthObject.AuthenticatedUser.ILA)
                        {
                            tempLotTransaction.ExpirationDate = DateTime.Now.AddYears(1);
                        }

                        result = _tempLotTransactionRepository.Update(tempLotTransaction);
                    }
                    else
                    {
                        TempLotTransaction tempLotTransaction = new TempLotTransaction()
                        {
                            ExpirationDate = DateTime.Now.AddMinutes(30),
                            LotId = ParseIdUtility.Id(model.Lot),
                            LotKey = ParseIdUtility.Key(model.Lot),
                            UserId = WebAuthObject.AuthenticatedUser.UI,
                            ProjectCode = model.ProjectCode
                        };

                        if (WebAuthObject.AuthenticatedUser.ILA)
                        {
                            tempLotTransaction.ExpirationDate = DateTime.Now.AddYears(1);
                        }

                        result = _tempLotTransactionRepository.Create(tempLotTransaction);
                        if (result.IsSuccessful)
                        {
                            if (!WebAuthObject.AuthenticatedUser.ILA)
                            {
                                //Create Lot Booking Logs
                                HttpRequestBase baseRequest = ((HttpContextWrapper)Request.Properties["MS_HttpContext"]).Request as HttpRequestBase;
                                HttpBrowserCapabilitiesBase browser = baseRequest.Browser;
                                string browserUsed = browser.Browser + " " + browser.Version;

                                LotBookingLogs lotBookingLogs = new LotBookingLogs()
                                {
                                    LotId = ParseIdUtility.Id(model.Lot).ToString(),
                                    LotKey = ParseIdUtility.Key(model.Lot),
                                    ProjectCode = model.ProjectCode,
                                    Subject = "Customer Portal Lot Booking",
                                    Detail = "The lot: " + ParseIdUtility.Id(model.Lot).ToString() + "_" + ParseIdUtility.Key(model.Lot) + " has been added to cart by: " + WebAuthObject.AuthenticatedUser.UN,
                                    Browser = browserUsed,
                                    Device = "Desktop",
                                    HostName = Dns.GetHostName(),
                                    IpAddress = Dns.GetHostByName(Dns.GetHostName()).AddressList[0].ToString(),
                                    MacAddress = (
                                        from nic in NetworkInterface.GetAllNetworkInterfaces()
                                        where nic.OperationalStatus == OperationalStatus.Up
                                        select nic.GetPhysicalAddress().ToString()
                                    ).FirstOrDefault(),
                                    CreatedBy = WebAuthObject.AuthenticatedUser.UN,
                                    IsSuccess = true,
                                };

                                _lotBookingLogsRepository.Create(lotBookingLogs);
                            }

                            var CustomerCart = _CartRepository.GetCartByCustomerIdAndProject(WebAuthObject.AuthenticatedUser.UI, model.ProjectCode);

                            if (CustomerCart != null)
                            {
                                var cartDetail = new CartDetails
                                {
                                    CartID = CustomerCart.Id,
                                    TempLotTransactionId = result.Id,
                                    Site = model.ProjectCode,
                                    UserId = WebAuthObject.AuthenticatedUser.UI
                                };
                                _CartRepository.InsertCartDetail(cartDetail);
                            }
                            else
                            {
                                var CartModel = new Cart
                                {
                                    CustomerId = WebAuthObject.AuthenticatedUser.UI,
                                    ProjectCode = model.ProjectCode
                                };
                                var FirstTimeUserCart = _CartRepository.Create(CartModel);

                                if (FirstTimeUserCart.IsSuccessful)
                                {
                                    var cartDetail = new CartDetails
                                    {
                                        CartID = FirstTimeUserCart.Id,
                                        TempLotTransactionId = result.Id,
                                        Site = model.ProjectCode,
                                        UserId = WebAuthObject.AuthenticatedUser.UI
                                    };
                                    _CartRepository.InsertCartDetail(cartDetail);
                                }
                            }


                        }
                    }
                }
                else
                {
                    result.IsSuccessful = false;
                    result.Messages = checking.Messages;
                }

            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                result.Messages.Add(ex.Message);
                LogUtility.WriteLog(LogUtility.Types.Exception, "Create Temp Transaction", ex.Message);
            }

            return result;
        }

        [HttpGet]
        public async Task<CartViewModel> GetCartList(string pc)
        {
            var pcode = pc;
            CartViewModel result = new CartViewModel();

            var cartModel = _CartRepository.GetCartByCustomerIdAndProject(WebAuthObject.AuthenticatedUser.UI, pc);
            var _FilteredTerms = _filteredTermsRepository.GetFilteredTerms(pc);

            List<LotViewModel> listView = new List<LotViewModel>();

            if (cartModel != null)
            {
                foreach (var item in cartModel.CartDetails)
                {
                    TempLotTransaction tempLotTransaction = _tempLotTransactionRepository.GetById(item.TempLotTransactionId);

                    if (tempLotTransaction != null)
                    {
                        if (tempLotTransaction.ExpirationDate > DateTime.Now && item.IsFinished == false)
                        {
                            string lotInfoURL = String.Format("api/Reference/GetLot?id={0}&projectCode={1}", tempLotTransaction.LotId + "_" + tempLotTransaction.LotKey, pc);
                            LotViewModel lotData = await APIHandler.GetPMSItem<LotViewModel>(lotInfoURL);
                            lotData.CartDetailsId = item.CartDetailsId;
                            lotData.IsFinished = item.IsFinished;
                            string MCF_URL = String.Format("api/Reference/GetMaintenanceCareFundDetailBySector?id=" + lotData.Sector.Id + "_" + lotData.Sector.Key);
                            lotData.MCFData = await APIHandler.GetPMSItem<MaintenanceCareFundDetail>(MCF_URL);

                            lotData.ExclusiveTerms = new List<DropDownViewModel>();



                            if (_FilteredTerms.Count() > 0)
                            {
                                foreach (var terms in _FilteredTerms)
                                {

                                    if (terms.PhaseCode == lotData.PhaseCode && terms.SectorCode == lotData.SectorCode && terms.LotClassCode == "")
                                    {
                                        string paymentPlanURL = String.Format("api/Reference/GetPaymentPlanBy?code={0}", terms.PaymentPlanCode);
                                        PMSPaymentPlanModel pms_Plans = await APIHandler.GetPMSItem<PMSPaymentPlanModel>(paymentPlanURL);
                                        if (pms_Plans.IsSomething())
                                        {
                                            lotData.ExclusiveTerms.Add(new PaymentTermDropDownViewModel()
                                            {
                                                Text = pms_Plans.Description,
                                                Code = pms_Plans.Code,
                                                Value = pms_Plans.ComposedId,
                                                IsNoAgent = false
                                            });
                                        }
                                    }
                                    else if (terms.PhaseCode == lotData.PhaseCode && terms.SectorCode == lotData.SectorCode && terms.LotClassCode == lotData.LotClassCode)
                                    {
                                        string paymentPlanURL = String.Format("api/Reference/GetPaymentPlanBy?code={0}", terms.PaymentPlanCode);
                                        PMSPaymentPlanModel pms_Plans = await APIHandler.GetPMSItem<PMSPaymentPlanModel>(paymentPlanURL);
                                        if (pms_Plans.IsSomething())
                                        {
                                            lotData.ExclusiveTerms.Add(new PaymentTermDropDownViewModel()
                                            {
                                                Text = pms_Plans.Description,
                                                Code = pms_Plans.Code,
                                                Value = pms_Plans.ComposedId,
                                                IsNoAgent = false
                                            });
                                        }
                                    }
                                    else if (terms.PhaseCode == lotData.PhaseCode && terms.SectorCode == "" && terms.LotClassCode == lotData.LotClassCode)
                                    {
                                        string paymentPlanURL = String.Format("api/Reference/GetPaymentPlanBy?code={0}", terms.PaymentPlanCode);
                                        PMSPaymentPlanModel pms_Plans = await APIHandler.GetPMSItem<PMSPaymentPlanModel>(paymentPlanURL);
                                        if (pms_Plans.IsSomething())
                                        {
                                            lotData.ExclusiveTerms.Add(new PaymentTermDropDownViewModel()
                                            {
                                                Text = pms_Plans.Description,
                                                Code = pms_Plans.Code,
                                                Value = pms_Plans.ComposedId,
                                                IsNoAgent = false
                                            });
                                        }
                                    }

                                    else if (terms.PhaseCode == lotData.PhaseCode && terms.SectorCode == "" && terms.LotClassCode == lotData.LotClassCode)
                                    {
                                        string paymentPlanURL = String.Format("api/Reference/GetPaymentPlanBy?code={0}", terms.PaymentPlanCode);
                                        PMSPaymentPlanModel pms_Plans = await APIHandler.GetPMSItem<PMSPaymentPlanModel>(paymentPlanURL);
                                        if (pms_Plans.IsSomething())
                                        {
                                            lotData.ExclusiveTerms.Add(new PaymentTermDropDownViewModel()
                                            {
                                                Text = pms_Plans.Description,
                                                Code = pms_Plans.Code,
                                                Value = pms_Plans.ComposedId,
                                                IsNoAgent = false
                                            });
                                        }
                                    }
                                    //if (lotData.LotClassCode == "SPR")
                                    //{
                                    //    string paymentPlanURL = @"api/Reference/GetPaymentPlanBy?code=SPLIT%20MAP%2048%20MCF";
                                    //    PMSPaymentPlanModel pms_Plans = await APIHandler.GetPMSItem<PMSPaymentPlanModel>(paymentPlanURL);
                                    //    if (pms_Plans.IsSomething())
                                    //    {
                                    //        lotData.ExclusiveTerms.Add(new PaymentTermDropDownViewModel()
                                    //        {
                                    //            Text = pms_Plans.Description,
                                    //            Code = pms_Plans.Code,
                                    //            Value = pms_Plans.ComposedId,
                                    //            IsNoAgent = false
                                    //        });
                                    //    }
                                    //}
                                }

                            }



                            // List<PMSPaymentPlanModel> paymentPlans = await APIHandler.GetPMSList<PMSPaymentPlanModel>(paymentPlanURL);

                            //var pms_Plans = paymentPlans.FirstOrDefault();


                            //lotData.ExclusiveTerms.Add(new PaymentTermDropDownViewModel()
                            //{
                            //    Text = pms_Plans.Description,
                            //    Code = pms_Plans.Code,
                            //    Value = pms_Plans.PaymentPlan.ComposedId,
                            //    IsNoAgent = false
                            //});

                            listView.Add(lotData);
                        }
                    }
                }
                result.Lots = listView;


                result.LotCount = listView.Count().ToString();




            }
            return result;
        }

        [HttpGet]
        public async Task<List<CartMainLayout>> GetCartAllSite()
        {
            String projectURL = "api/Reference/GetProjectsForMasterFile";
            List<PMSProject> projects = await APIHandler.GetPMSList<PMSProject>(projectURL);



            var CartHeaderData = _CartRepository.GetCartsLayout(WebAuthObject.AuthenticatedUser.UI);
            List<CartMainLayout> CartMain = new List<CartMainLayout>();

            foreach (var item in CartHeaderData)
            {
                int NumberOfLotsPerSite = 0;
                foreach (var item2 in item.CartDetails)
                {
                    TempLotTransaction tempLotTransaction = _tempLotTransactionRepository.GetById(item2.TempLotTransactionId);
                    if (tempLotTransaction != null)
                    {
                        if (tempLotTransaction.ExpirationDate > DateTime.Now && item2.IsFinished == false)
                        {
                            NumberOfLotsPerSite++;
                        }
                    }
                }




                CartMainLayout cartMain = new CartMainLayout();
                cartMain.ProjectCode = projects.Find(x => x.Code == item.ProjectCode).Code;
                cartMain.ProjectName = projects.Find(x => x.Code == item.ProjectCode).Description;
                cartMain.LotCount = NumberOfLotsPerSite;



                if (cartMain.LotCount > 0)
                {
                    CartMain.Add(cartMain);
                }
            }
            return CartMain;
        }

        [HttpGet]
        public MessageResponse RemoveCart(int id)
        {
            MessageResponse result = new MessageResponse();

            try
            {
                CartDetails cartData = _CartDetailsRepository.GetById(id);
                TempLotTransaction tempLotData = _tempLotTransactionRepository.GetById(cartData.TempLotTransactionId);
                if (cartData.IsSomething() && tempLotData.IsSomething())
                {
                    //Cart Details
                    cartData.IsFinished = true;
                    _CartDetailsRepository.Update(cartData);

                    //Temp Lot Transaction
                    tempLotData.IsDeleted = true;
                    tempLotData.ExpirationDate = DateTime.Now.AddMinutes(-100);
                    _tempLotTransactionRepository.Update(tempLotData);

                    result.Messages.Add("Lot was successfully removed");
                }
                else
                {
                    result.Messages.Add("Cart details was not found in the database");
                }
            }
            catch (Exception ex)
            {
                result.Messages.Add(ex.Message);

            }

            return result;
        }

        [HttpGet]
        public MessageResponse CleanCart()
        {
            MessageResponse result = new MessageResponse();

            try
            {
                List<TempLotTransaction> tempLotTransaction = _tempLotTransactionRepository.GetAllExpiredTransactions(WebAuthObject.AuthenticatedUser.UI).ToList();

                if (tempLotTransaction.IsSomething())
                {
                    foreach (var item in tempLotTransaction)
                    {
                        CartDetails cartDetails = _CartDetailsRepository.GetByTempLotTransactionId(item.Id);
                        if (cartDetails.IsSomething())
                        {
                            if (cartDetails.IsFinished == false)
                            {
                                cartDetails.IsFinished = true;
                                _CartDetailsRepository.Update(cartDetails);
                            }
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                result.Messages.Add(ex.Message);

            }

            return result;
        }

        public LotTransactionResponse CheckLotBookingReservation([FromBody] LotBookingParam model)
        {
            AppDbContext context = new AppDbContext();
            LotTransactionResponse result = new LotTransactionResponse();
            String ip = HttpContext.Current.Request.UserHostAddress;
            //int transactionId = 3695;

            List<TempLotTransaction> tempLotBookings = context.TempLotTransactions.Where(t => t.ExpirationDate > DateTime.Now && !t.IsDeleted).ToList();
            if (tempLotBookings.Count(t => t.LotBookingUserId == model.LotBookingId) >= 1)
            {
                try
                {
                    //update user ID depends on the customer's ID
                    MessageResponse results = new MessageResponse();
                    TempLotTransaction tempLotTransaction = _tempLotTransactionRepository.GetByIp(model.LotBookingId);
                    tempLotTransaction.UserId = WebAuthObject.AuthenticatedUser.UI;
                    results = _tempLotTransactionRepository.Update(tempLotTransaction);

                    if (tempLotTransaction.LastModifiedDate == null)
                    {
                        TempLotTransaction data = _tempLotTransactionRepository.GetByIp(model.LotBookingId);

                        if (data.IsViewed != true)
                        {
                            result = new LotTransactionResponse()
                            {
                                ProjectCode = data.ProjectCode,
                                LotId = data.LotId,
                                LotKey = data.LotKey,
                                IpAddress = data.IpAddress
                            };

                            result.IsSuccessful = true;
                            tempLotTransaction.IsViewed = true;
                            results = _tempLotTransactionRepository.Update(data);
                        }
                        else
                        {
                            result.IsSuccessful = false;
                        }

                    }
                    else
                    {
                        TempLotTransaction data = _tempLotTransactionRepository.GetByIps(model.LotBookingId);

                        if (data.IsViewed != true)
                        {
                            result = new LotTransactionResponse()
                            {
                                ProjectCode = data.ProjectCode,
                                LotId = data.LotId,
                                LotKey = data.LotKey,
                                IpAddress = data.IpAddress
                            };

                            result.IsSuccessful = true;
                            tempLotTransaction.IsViewed = true;
                            results = _tempLotTransactionRepository.Update(data);
                        }
                        else
                        {
                            result.IsSuccessful = false;
                        }
                    }
                }
                catch (Exception ex)
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Something went wrong with your Lot Booking Reservation. Please contact our system support");
                    LogUtility.WriteLog(LogUtility.Types.Exception, "Website Lot Booking", ex.Message);
                }
            }

            return result;
        }
        public MessageResponse WebsiteLotBookingAddCookie([FromBody] LotBookingParam model)
        {
            HttpCookie ForestLakePath = new HttpCookie("ForestLakeWebsiteLotBookingPath", model.Path);
            HttpContext.Current.Response.Cookies.Add(ForestLakePath);

            HttpCookie ForestLakeIsViewed = new HttpCookie("ForestLakeWebsiteLotBookingIsViewed", "0");
            HttpContext.Current.Response.Cookies.Add(ForestLakeIsViewed);

            MessageResponse result = new MessageResponse();
            result.IsSuccessful = true;
            return result;
        }
        public MessageResponse CheckWebsiteLotBookingCookie([FromBody] LotBookingParam model)
        {
            MessageResponse result = new MessageResponse();

            HttpCookie ForestLakeIsViewed = new HttpCookie("ForestLakeWebsiteLotBookingIsViewed", "1");
            HttpContext.Current.Response.Cookies.Add(ForestLakeIsViewed);


            result.IsSuccessful = true;

            return result;
        }
        [HttpGet]
        public async Task<PendingTransactionViewModel> CheckWebsiteLotBookingTempTransaction(String lot, String projectCode, String LotBookingId)
        {

            String ip = HttpContext.Current.Request.UserHostAddress;

            string username = "customerportal";
            User user = _userRepository.GetByUsername(username);


            PendingTransactionViewModel result = new PendingTransactionViewModel();
            Boolean isLotAvailable = await CheckLotIfAvailable(lot, projectCode);

            if (isLotAvailable)
            {
                result = _tempLotTransactionRepository.CheckWebsiteLotBookingIfHasPendingTransaction(lot, LotBookingId);
            }
            else
            {
                result.IsValid = false;
                result.Messages.Add("Lot is not available.");
            }

            return result;
        }
        public async Task<MessageResponse> CreateWebsiteLotBookingTempTransaction([FromBody] LotBookingParam model)
        {

            String ip = HttpContext.Current.Request.UserHostAddress;

            MessageResponse result = new MessageResponse();

            try
            {
                PendingTransactionViewModel checking = new PendingTransactionViewModel();

                checking = await CheckWebsiteLotBookingTempTransaction(model.Lot, model.ProjectCode, model.LotBookingId);

                if (checking.IsValid)
                {
                    if (checking.ExpirationDate.HasValue)
                    {
                        TempLotTransaction tempLotTransaction = _tempLotTransactionRepository.GetById(checking.Id);
                        tempLotTransaction.ExpirationDate = DateTime.Now.AddMinutes(20);
                        tempLotTransaction.LastModifiedDate = DateTime.Now;
                        tempLotTransaction.IsViewed = false;

                        result = _tempLotTransactionRepository.Update(tempLotTransaction);
                    }
                    else
                    {
                        var cookie = Request.Headers.GetCookies("ForestLake_Website_Lot_Booking_Id").FirstOrDefault();

                        AppDbContext context = new AppDbContext();
                        List<TempLotTransaction> tempLotBookings = context.TempLotTransactions.ToList();
                        int lotBookingUserId = tempLotBookings.Count + 1;


                        string username = "customerportal";
                        User user = _userRepository.GetByUsername(username);

                        if (cookie == null)
                        {
                            HttpCookie ForestLake_Id = new HttpCookie("ForestLake_Website_Lot_Booking_Id", Convert.ToString(lotBookingUserId));
                            HttpContext.Current.Response.Cookies.Add(ForestLake_Id);


                            TempLotTransaction tempLotTransaction = new TempLotTransaction()
                            {
                                ExpirationDate = DateTime.Now.AddMinutes(20),
                                LotId = ParseIdUtility.Id(model.Lot),
                                LotKey = ParseIdUtility.Key(model.Lot),
                                UserId = user.Id,
                                ProjectCode = ParseIdUtility.Key(model.ProjectCode),
                                IpAddress = ip,
                                Remarks = "Website Lot Booking",
                                LotBookingUserId = Convert.ToString(lotBookingUserId)
                            };

                            result = _tempLotTransactionRepository.Create(tempLotTransaction);
                        }
                        else
                        {
                            string lotBookingId = cookie["userId"].Value;
                            string lotBookingIpAddress = cookie["ipAddress"].Value;

                            TempLotTransaction tempLotTransaction = new TempLotTransaction()
                            {
                                ExpirationDate = DateTime.Now.AddMinutes(20),
                                LotId = ParseIdUtility.Id(model.Lot),
                                LotKey = ParseIdUtility.Key(model.Lot),
                                UserId = user.Id,
                                ProjectCode = ParseIdUtility.Key(model.ProjectCode),
                                IpAddress = ip,
                                Remarks = "Website Lot Booking",
                                LotBookingUserId = model.LotBookingId
                            };

                            result = _tempLotTransactionRepository.Create(tempLotTransaction);
                        }
                    }

                }
                else
                {
                    result.IsSuccessful = false;
                    result.Messages = checking.Messages;
                }

            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                result.Messages.Add(ex.Message);
                LogUtility.WriteLog(LogUtility.Types.Exception, "Create Website Lot Booking Temp Transaction", ex.Message);
            }

            return result;
        }

        #endregion

        #region Site Park

        public async Task<SiteParkViewModel> GetSiteParkDetail(String projectCode)
        {
            SiteParkViewModel result = new SiteParkViewModel();

            string projectURL = String.Format("api/Reference/CP_GetLandOwners?projectCode={0}", projectCode);
            List<LandOwner> landOwnerData = await APIHandler.GetPMSList<LandOwner>(projectURL);

            if (landOwnerData.IsSomething() && landOwnerData.Any())
            {
                result.ProjectDescription = landOwnerData[0].ProjectDescription;
                result.ProjectLocation = landOwnerData[0].ProjectLocation;
                result.SiteParks = new List<LandOwnerProjectClassificationViewModel>();

                List<ProjectClassification> projectClassifications = _projectClassificationRepository.GetByProjectCode(projectCode).ToList();
                if (projectClassifications.Any())
                {
                    //var finalList = landOwnerData.Where(t => projectClassifications.Select(x => x.LandOwnerIdKey).Contains(t.ComposedId));
                    //foreach (var item in finalList)
                    //{
                    //    var itemResult = projectClassifications.FirstOrDefault(t => t.LandOwnerIdKey == item.ComposedId);
                    //    result.SiteParks.Add(new LandOwnerProjectClassificationViewModel()
                    //    {
                    //        Code = item.Code,
                    //        Description = item.Description,
                    //        LandOwnerIdKey = item.ComposedId
                    //    });
                    //}

                    foreach (var item in projectClassifications)
                    {
                        if (item.IsSingle)
                        {
                            result.SiteParks.Add(new LandOwnerProjectClassificationViewModel()
                            {
                                Code = String.Empty,
                                //Description = String.Empty,
                                Description = item.Name,
                                LandOwnerIdKey = String.Empty,
                            });
                        }
                        else
                        {
                            var loData = landOwnerData.FirstOrDefault(t => t.ComposedId == item.LandOwnerIdKey);

                            result.SiteParks.Add(new LandOwnerProjectClassificationViewModel()
                            {
                                Code = loData.IsSomething() ? loData.Code : String.Empty,
                                //Description = loData.IsSomething() ? loData.Description : String.Empty,
                                Description = item.Name,
                                LandOwnerIdKey = loData.IsSomething() ? loData.ComposedId : String.Empty
                            });
                        }

                    }
                }
            }

            return result;
        }


        #endregion

        #region SOA

        [HttpGet]
        public async Task<SOA_Express> GetHashedId(string hashedId)
        {
            var hashids = new Hashids(WebConfigurationManager.AppSettings["hashedIdSalt"], 11);

            SOA_Express soa = new SOA_Express();
            var decodedHash = hashids.Decode(hashedId);
            string result = string.Empty;
            if (decodedHash.Length > 1)
            {
                String projectURL = "api/Reference/GetProjectBySiteCode?siteCode=" + decodedHash[1].ToString();
                var project = await APIHandler.GetPMSItem<PMSProject>(projectURL);

                if (project.Code.IsSomething())
                {
                    soa = await APIHandler.GetPMSItem<SOA_Express>("api/Reference/GetSOA_Express?id=" + decodedHash[0].ToString() + "&projectCode=" + project.Code);
                    //soa = await APIHandler.GetPMSItem<SOA_Express>("api/Reference/GetSOA_Express?id=6405&projectCode=BAC");


                    ////result = "WAREHOUSE SOA EXPRESS ID : " + decodedHash[0].ToString() + " PROJECT CODE :" + project.Code;
                    //if (soa.PE_Id > 0)
                    //{
                    //}
                    //else
                    //{
                    //    soa.PE_Id = 1;
                    //}
                }

            }
            return soa;
        }

        [HttpGet]
        public async Task<string> DecodeId(string hashedId)
        {
            var hashids = new Hashids(WebConfigurationManager.AppSettings["hashedIdSalt"], 11);
            var decodedHash = hashids.Decode(hashedId);
            string result = string.Empty;
            if (decodedHash.Length > 1)
            {
                String projectURL = "api/Reference/GetProjectBySiteCode?siteCode=" + decodedHash[1].ToString();
                var project = await APIHandler.GetPMSItem<PMSProject>(projectURL);

                result = $"PE ID : {decodedHash[0]} SiteCode : {decodedHash[1]} ProjectCode : {project.Code} \n TestDATA : {hashids.Encode(20, 9)}";
            }
            return result;
        }

        //[HttpGet]
        //public async Task<PaymentExpressViewModel> GetSOAFromSMS2(int notifId)
        //{

        //    PaymentExpressViewModel VM = new PaymentExpressViewModel();
        //    if (notifId.IsSomething())
        //    {

        //        PaymentNotifcation notif = _PayExpressRepository.GetGeneratedSOAByWarehouse(notifId);
        //        if (notif != null)
        //        {
        //            StatementOfAccount soa = await APIHandler.GetPMSItem<StatementOfAccount>("api/Reference/CheckSoaID?id=" + notif.SOA_Id+"&projectCode="+notif.ProjectCode);
        //            CustomerName customerN = await APIHandler.GetPMSItem<CustomerName>("api/Reference/GetProspectNameById?id=" + notif.ProspectId.ToString() + "&projectCode=" + notif.ProjectCode);

        //            if (soa != null)
        //            {

        //                bool CheckIfPaid = _paymentTransactionRepository.IsPaid(soa.PurchaseAgreementNumber, soa.DueDate);
        //                if (CheckIfPaid)
        //                {
        //                    //paid
        //                    VM.IsPaid = true;
        //                }

        //                string FormattedName = "";
        //                if (customerN.IsSomething())
        //                {
        //                    string firstname = customerN.FirstName.Substring(0, 1);
        //                    FormattedName = customerN.SurName + ", " + firstname + "." + customerN.MiddleName + ".";
        //                    VM.Prospect = notif.ProspectId.ToString();
        //                }


        //                soa.FullName = FormattedName;
        //                string PANO = soa.PurchaseAgreementNumber;
        //                StringBuilder sb = new StringBuilder(soa.PurchaseAgreementNumber);
        //                sb.Remove(0, 9);
        //                soa.CutOffDate = soa.CutOffDate.AddMonths(+1);
        //                soa.PurchaseAgreementNumber = "XXX-XXXXX" + sb.ToString();

        //                VM.SOA = soa;
        //                VM.PANo = PANO;
        //                VM.Project = notif.ProjectCode;

        //                VM.TotalAmount = (VM.SOA.Penalty + VM.SOA.Ammortization) + (VM.SOA.PreviousAmountDueTotal - VM.SOA.TotalPayment);
        //                VM.PreviousBalance = VM.SOA.PreviousAmountDueTotal - VM.SOA.TotalPayment;
        //                VM.TotalBalance = VM.SOA.Penalty + VM.SOA.Ammortization;

        //                LastPaymentReceived lastPayment = await GetLastPaymentReceived(notif.ProspectId, PANO, notif.ProjectCode);

        //                if (lastPayment != null)
        //                {
        //                    VM.LastPayment = lastPayment;
        //                }

        //            }
        //            else
        //            {
        //                VM.notfound = true;
        //            }
        //        }
        //        else
        //        {
        //            VM.notfound = true;
        //        }
        //    }

        //    return VM;
        //}


        [HttpGet]
        public async Task<PaymentExpressViewModel> GetSOAFromSMS(string Id)
        {
            PaymentExpressViewModel VM = new PaymentExpressViewModel();
            var hashids = new Hashids(WebConfigurationManager.AppSettings["hashedIdSalt"], Int32.Parse(WebConfigurationManager.AppSettings["soachar"]));

            var decodedHash = hashids.Decode(Id);
            if (decodedHash.Length > 1)
            {
                String projectURL = "api/Reference/GetProjectBySiteCode?siteCode=" + decodedHash[1].ToString();
                var project = await APIHandler.GetPMSItem<PMSProject>(projectURL);
                if (project.Code.IsSomething())
                {
                    SOA_Express soa = await APIHandler.GetPMSItem<SOA_Express>("api/Reference/GetSOA_Express?id=" + decodedHash[0].ToString() + "&projectCode=" + project.Code);
                    if (soa != null)
                    {
                        bool CheckIfPaid = _paymentTransactionRepository.IsPaid(soa.PurchaseAgreementNumber, soa.DueDate);
                        if (CheckIfPaid)
                        {
                            //paid
                            VM.IsPaid = true;
                        }


                        string PANO = soa.PurchaseAgreementNumber;
                        StringBuilder sb = new StringBuilder(soa.PurchaseAgreementNumber);
                        sb.Remove(0, 9);
                        soa.CutOffDate = soa.CutOffDate.AddMonths(+1);
                        soa.PurchaseAgreementNumber = "XXX-XXXXX" + sb.ToString();
                        VM.PANo = PANO;
                        VM.Project = project.Code;
                        VM.SOA = soa;

                        LastPaymentReceived lastPayment = await GetLastPaymentReceived(soa.ProspectId, PANO, project.Code);

                        if (lastPayment != null)
                        {
                            VM.LastPayment = lastPayment;
                        }
                        else
                        {
                            lastPayment = new LastPaymentReceived();
                            VM.LastPayment = lastPayment;
                        }
                    }
                }

            }
            else
            {
                VM.notfound = true;
            }
            return VM;
        }

        [HttpGet]
        public async Task<SOAViewModel> GetSOADetails(string cutOffDate, String paNo, String projectCode)
        {
          
            SOAViewModel result = new SOAViewModel();

            if (cutOffDate.IsSomething() && paNo.IsSomething() && projectCode.IsSomething())
            {
                Customer customer = _customerRepository.GetByUserId(WebAuthObject.AuthenticatedUser.UI);

                if (customer.IsSomething())
                {
                    var formattedPA = Helpers.GetNumericPANo(paNo);

                    String getProspectByEmailURL = String.Format("api/Reference/GetProspectByEmail?email={0}&paNo={1}&projectCode={2}", customer.EmailAddress, String.Empty, projectCode);
                    ExistingCustomerViewModel pmsCustomerByEmail = await APIHandler.GetPMSItem<ExistingCustomerViewModel>(getProspectByEmailURL);

                    String getProspectByNumberURL = String.Format("api/Reference/GetProspectByNumber?MobileNumber={0}&ProjectCode={1}", customer.MobileNumber, projectCode);
                    ExistingCustomerViewModel pmsCustomerByNumber = await APIHandler.GetPMSItem<ExistingCustomerViewModel>(getProspectByNumberURL);

                    //ExistingCustomerViewModel pmsCustomer = await APIHandler.GetPMSItem<ExistingCustomerViewModel>(String.Format("api/Reference/GetProspectByName?email={0}&paNo={1}&projectCode={2}&firstName={3}&lastName={4}&birthdate={5}&mobileNo={6}", String.Empty, formattedPA, projectCode, customer.FirstName, customer.LastName, customer.Birthdate, customer.MobileNumber));
                    if (pmsCustomerByNumber.IsSomething() || pmsCustomerByEmail.IsSomething())
                    {
                        result.IsValid = true;

                        String headerURL = String.Format("api/Reference/GetCustomerPortalSOAHeader?cutOffDate={0}&paNo={1}&projectCode={2}", cutOffDate, paNo, projectCode);
                        String pastDueURL = String.Format("api/Reference/GetCustomerPortalSOAPastDue?cutOffDate={0}&paNo={1}&projectCode={2}", cutOffDate, paNo, projectCode);
                        String paymentURL = String.Format("api/Reference/GetCustomerPortalSOAPayment?cutOffDate={0}&paNo={1}&projectCode={2}", cutOffDate, paNo, projectCode);
                        String projectURL = String.Format("api/Reference/GetProjectBy?code={0}", projectCode.ToUpper());

                        List<SOAHeader> soaHeaders = await APIHandler.GetPMSList<SOAHeader>(headerURL);
                        List<SOAPastDue> sOAPastDues = await APIHandler.GetPMSList<SOAPastDue>(pastDueURL);
                        var completeSOAPayments = await APIHandler.GetPMSList<SOAPayment>(paymentURL);

                        if (completeSOAPayments.Any())
                        {
                            result.SOAPayments = completeSOAPayments.Where(t => !t.ORNo.Contains("CM")).OrderByDescending(t => t.ORDate).Take(3).ToList();
                        }
                        decimal NetComm = 0;
                        if (soaHeaders.Any())
                        {
                            SOAHeader headerData = soaHeaders.FirstOrDefault();

                            if (headerData.IsVoucherable)
                            {
                                string lotInfoURL = String.Format("api/Reference/GetLotByDescriptionAndSite?lotDescription={0}&projectCode={1}", headerData.LotDescription, projectCode);
                                LotViewModel lotData = await APIHandler.GetPMSItem<LotViewModel>(lotInfoURL);

                                string paymentPlanURL = String.Format("api/Reference/GetPaymentPlanBy?code={0}", headerData.PaymentPlan);
                                PMSPaymentPlanModel pms_Plans = await APIHandler.GetPMSItem<PMSPaymentPlanModel>(paymentPlanURL);

                                if (pms_Plans.IsSomething())
                                {
                                    if (lotData.IsSomething())
                                    {
                                        var VoucherData = _voucherCodesRepository.GetVoucherSOA(projectCode, lotData.PhaseCode, lotData.SectorCode, lotData.LotClassCode, pms_Plans.ComposedId);

                                        if (VoucherData.IsSomething())
                                        {
                                            NetComm = VoucherData.DiscountAmount;
                                            result.NetComm = VoucherData.DiscountAmount;
                                        }
                                    }
                                }

                            }

                            result.SOAHeader = new SOAHeader()
                            {
                                FullName = headerData.FullName,
                                ContactNo = headerData.ContactNo,
                                FullAddress = headerData.FullAddress,
                                CollectorName = headerData.CollectorName,
                                PANo = headerData.PANo,
                                LotDescription = headerData.LotDescription,
                                NTP2 = headerData.NTP2,
                                ContractDate = headerData.ContractDate,
                                PaymentPlan = headerData.PaymentPlan,
                                PrincipalBalance = headerData.PrincipalBalance,
                                CurrentMAP = sOAPastDues.Any() ? sOAPastDues.FirstOrDefault().CurrentDue : 0,
                                PreviousMonthBalance = soaHeaders.Sum(t => t.PreviousMonthBalance),
                                MAP = headerData.MAP ,
                                DueDate = headerData.DueDate,
                                Penalty = soaHeaders.Sum(t => t.Penalty),
                                TransactionType = headerData.TransactionType,
                                CutOffDate = headerData.CutOffDate,
                            };
                        }

                        if (sOAPastDues.Any())
                        {
                            SOAPastDue pastDueData = sOAPastDues.FirstOrDefault();

                            result.SOAPastDue = new SOAPastDue()
                            {
                                PreviousMonthDue = pastDueData.PreviousMonthDue,
                                PreviousPayments = pastDueData.PreviousPayments,
                                TotalInterest = pastDueData.TotalInterest,
                                TotalPrincipal = pastDueData.TotalPrincipal,
                                PANo = pastDueData.PANo,
                                CutOffDate = pastDueData.CutOffDate,
                                CurrentDue = pastDueData.CurrentDue
                            };
                        }


                        decimal principalPayment = completeSOAPayments.Sum(t => t.Principal);
                        decimal interestPayment = completeSOAPayments.Sum(t => t.Interest);
                        decimal totalPrincipalBalance = result.SOAHeader.NTP2 - principalPayment;
                        result.PrincipalBalance = totalPrincipalBalance < 0 ? 0 : totalPrincipalBalance;

                        decimal totalPrincipal = (result.SOAPastDue.TotalPrincipal - principalPayment) < 0 ? 0 : result.SOAPastDue.TotalPrincipal - principalPayment;
                        decimal totalInterest = (result.SOAPastDue.TotalInterest - interestPayment) < 0 ? 0 : result.SOAPastDue.TotalInterest - interestPayment;
                        result.TotalRemainingBalance = totalPrincipal + totalInterest;

                        decimal totalPrevious = result.SOAPastDue.PreviousMonthDue - result.SOAPastDue.PreviousPayments;
                        totalPrevious = (totalPrevious < 0 ? 0 : totalPrevious);

                        decimal totalCurrent = result.SOAHeader.CurrentMAP + result.SOAHeader.Penalty;
                        result.TotalAmountDue = result.SOAHeader.PreviousMonthBalance + (result.SOAHeader.CurrentMAP - NetComm) + result.SOAHeader.Penalty;
                        result.TotalRemainingBalancePrevious = totalPrevious;

                        result.Project = await APIHandler.GetPMSItem<PMSProjectDetails>(projectURL);
                    }
                    else
                    {
                        result.IsValid = false;
                    }
                }
                else
                {
                    result.IsValid = false;
                }
            }
            else
            {
                result.IsValid = false;
            }

            return result;
        }

        [HttpGet]
        public async Task<MessageResponse> GetSOAForDeatailTest(DateTime cutOffDate, String paNo, String projectCode)
        {
            var result = new MessageResponse();
            if (cutOffDate.IsSomething() && paNo.IsSomething() && projectCode.IsSomething())
            {
                Customer customer = _customerRepository.GetByUserId(WebAuthObject.AuthenticatedUser.UI);
                if (customer.IsSomething())
                {
                    var formattedPA = Helpers.GetNumericPANo(paNo);
                    String completePaNo = String.Format("{0}-PA{1}", projectCode, paNo);
                    result.IsSuccessful = true;

                    List<string> testResult = new List<string>()
                    {
                       "Firstname : " + customer.FirstName,
                       "Lastname : " + customer.LastName,
                       "Mobile : " + customer.MobileNumber,
                       "Email :" + customer.EmailAddress,
                       "CompletePANO :" + completePaNo,
                       "FormattedPANO :" +formattedPA,
                       "DefaultPANO :" + paNo,
                       "ProjectCOde :"+ projectCode
                    };

                    result.Messages = testResult;

                    ExistingCustomerViewModel pmsCustomer = await APIHandler.GetPMSItem<ExistingCustomerViewModel>(
                        String.Format("api/Reference/GetProspectByEmail?email={0}&paNo={1}&projectCode={2}&firstName={3}&lastName={4}&birthdate={5}&mobileNo={6}",
                        customer.EmailAddress, formattedPA, projectCode, customer.FirstName, customer.LastName, customer.Birthdate, customer.MobileNumber));

                    if (pmsCustomer.IsSomething())
                    {
                        result.IsSuccessful = true;
                    }
                    else
                    {
                        result.IsSuccessful = false;
                    }

                }
                else
                {
                    result.IsSuccessful = false;
                }
            }

            return result;
        }
        [HttpGet]
        public async Task<SOAViewModel> GetSOADetailForPayment(string cutOffDate, String paNo, String projectCode)
        {
            SOAViewModel result = new SOAViewModel();
            //ditomuna2
            //DateTime newcutoffdate = DateTime.ParseExact(cutOffDate, "MM/dd/yyyy",
            //                                    System.Globalization.CultureInfo.InvariantCulture);

            if (cutOffDate.IsSomething() && paNo.IsSomething() && projectCode.IsSomething())
            {
                Customer customer = _customerRepository.GetByUserId(WebAuthObject.AuthenticatedUser.UI);

                if (customer.IsSomething())
                {
                    result.IsValid = true;

                    var formattedPA = Helpers.GetNumericPANo(paNo);

                    //ExistingCustomerViewModel pmsCustomer = await APIHandler.GetPMSItem<ExistingCustomerViewModel>(
                    //    String.Format("api/Reference/GetProspectByName?email={0}&paNo={1}&projectCode={2}&firstName={3}&lastName={4}&birthdate={5}&mobileNo={6}",
                    //    String.Empty, formattedPA, projectCode, customer.FirstName, customer.LastName, customer.Birthdate, customer.MobileNumber));


                    String headerURL = String.Format("api/Reference/GetCustomerPortalSOAHeader?cutOffDate={0}&paNo={1}&projectCode={2}", cutOffDate, paNo, projectCode);
                    String pastDueURL = String.Format("api/Reference/GetCustomerPortalSOAPastDue?cutOffDate={0}&paNo={1}&projectCode={2}", cutOffDate, paNo, projectCode);
                    String paymentURL = String.Format("api/Reference/GetCustomerPortalSOAPayment?cutOffDate={0}&paNo={1}&projectCode={2}", cutOffDate, paNo, projectCode);


                    List<SOAHeader> soaHeaders = await APIHandler.GetPMSList<SOAHeader>(headerURL);
                    List<SOAPastDue> sOAPastDues = await APIHandler.GetPMSList<SOAPastDue>(pastDueURL);
                    var completeSOAPayments = await APIHandler.GetPMSList<SOAPayment>(paymentURL);

                    decimal NetComm = 0;

                    if (soaHeaders.Any())
                    {
                        SOAHeader headerData = soaHeaders.FirstOrDefault();

                        if (headerData.IsVoucherable)
                        {
                            string lotInfoURL = String.Format("api/Reference/GetLotByDescriptionAndSite?lotDescription={0}&projectCode={1}", headerData.LotDescription, projectCode);
                            LotViewModel lotData = await APIHandler.GetPMSItem<LotViewModel>(lotInfoURL);

                            string paymentPlanURL = String.Format("api/Reference/GetPaymentPlanBy?code={0}", headerData.PaymentPlan);
                            PMSPaymentPlanModel pms_Plans = await APIHandler.GetPMSItem<PMSPaymentPlanModel>(paymentPlanURL);

                            if (pms_Plans.IsSomething())
                            {
                                if (lotData.IsSomething())
                                {
                                    var VoucherData = _voucherCodesRepository.GetVoucherSOA(projectCode, lotData.PhaseCode, lotData.SectorCode, lotData.LotClassCode, pms_Plans.ComposedId);

                                    if (VoucherData.IsSomething())
                                    {
                                        NetComm = VoucherData.DiscountAmount;
                                        result.NetComm = VoucherData.DiscountAmount;
                                    }
                                }
                            }

                        }
                        result.SOAHeader = new SOAHeader()
                        {
                            FullName = headerData.FullName,
                            ContactNo = headerData.ContactNo,
                            FullAddress = headerData.FullAddress,
                            CollectorName = headerData.CollectorName,
                            PANo = headerData.PANo,
                            LotDescription = headerData.LotDescription,
                            NTP2 = headerData.NTP2,
                            ContractDate = headerData.ContractDate,
                            PaymentPlan = headerData.PaymentPlan,
                            PrincipalBalance = headerData.PrincipalBalance,
                            CurrentMAP = headerData.CurrentMAP,
                            PreviousMonthBalance = soaHeaders.Sum(t => t.PreviousMonthBalance),
                            MAP = headerData.MAP,
                            DueDate = headerData.DueDate,
                            Penalty = soaHeaders.Sum(t => t.Penalty),
                            TransactionType = headerData.TransactionType,
                            CutOffDate = headerData.CutOffDate
                        };
                    }

                    if (sOAPastDues.Any())
                    {
                        SOAPastDue pastDueData = sOAPastDues.FirstOrDefault();

                        result.SOAPastDue = new SOAPastDue()
                        {
                            PreviousMonthDue = pastDueData.PreviousMonthDue,
                            PreviousPayments = pastDueData.PreviousPayments,
                            TotalInterest = pastDueData.TotalInterest,
                            TotalPrincipal = pastDueData.TotalPrincipal,
                            PANo = pastDueData.PANo,
                            CutOffDate = pastDueData.CutOffDate,
                            CurrentDue = pastDueData.CurrentDue
                        };
                    }
                    else
                    {
                        result.SOAPastDue = new SOAPastDue();
                    }

                    decimal totalPrevious = result.SOAPastDue.PreviousMonthDue - result.SOAPastDue.PreviousPayments;
                    totalPrevious = (totalPrevious < 0 ? 0 : totalPrevious);
                    decimal totalCurrent = result.SOAHeader.CurrentMAP + result.SOAHeader.Penalty;

                    //result.TotalAmountDue = result.SOAHeader.PreviousMonthBalance + result.SOAHeader.CurrentMAP + result.SOAHeader.Penalty;
                    result.TotalAmountDue = result.SOAHeader.PreviousMonthBalance + (result.SOAHeader.CurrentMAP - NetComm) + result.SOAHeader.Penalty;
                    result.SOAHeader.CurrentMAP = result.SOAHeader.CurrentMAP - NetComm;
                    result.TotalRemainingBalancePrevious = totalPrevious;


                }
                else
                {
                    result.IsValid = false;
                }
            }
            else
            {
                result.IsValid = false;
            }

            return result;
        }

        #endregion

        #region Methods
        [HttpGet]
        public Boolean CheckIfFileExist(String type, String pa)
        {
            Boolean result = false;
            var path = String.Format("{0}\\{1}\\", "C:\\Files_TEST", type.ToUpper());
            if (WebAuthObject.IsProductionStage)
            {
                //For the meantime only
                path = String.Format("{0}\\{1}\\", "C:\\Files", type.ToUpper());


                //--Uncomment Below for PROD
                //AppConfig appConfig = _appConfigRepository.GetCode("SERVER_FILE_PATH");
                //path = String.Format("{0}\\{1}\\", appConfig.Value, type.ToUpper());

                //using (new Impersonator("mtocana", "WORKGROUP", "Mto12042019"))
                //{
                //    if (System.IO.File.Exists(String.Concat(path, fileName)))
                //    {
                //        return new FilePathResult(String.Concat(path, fileName), "application/pdf");
                //    }
                //}
            }

            String fileName = String.Empty;

            switch (type)
            {
                case "BAF":
                    fileName = String.Concat(pa, " - BAF.pdf");
                    break;
                case "PA":
                    fileName = String.Concat(pa, " - PURCHASE AGREEMENT FORM.pdf");
                    break;
                case "CO":
                    fileName = String.Concat(pa, ".pdf");
                    break;
                default:
                    break;
            }

            if (File.Exists(String.Concat(path, fileName)))
            {
                result = true;
            }

            return result;
        }

        private AsiaPay GetAsiaPayConfig()
        {
            List<Reference> asiaPayConfig = _referenceRepository.GetByReferenceTypeCode("ASIAPAY_CONFIG").ToList();
            AsiaPay result = null;

            if (asiaPayConfig.Any())
            {
                result = new AsiaPay()
                {
                    MerchantId = asiaPayConfig.FirstOrDefault(t => t.Code == "ASIAPAY_CONFIG_MERCHANTID").Name,
                    CurrCode = asiaPayConfig.FirstOrDefault(t => t.Code == "ASIAPAY_CONFIG_CURRCODE").Name,
                    MPSMode = asiaPayConfig.FirstOrDefault(t => t.Code == "ASIAPAY_CONFIG_MPSMODE").Name,
                    PayType = asiaPayConfig.FirstOrDefault(t => t.Code == "ASIAPAY_CONFIG_PAYTYPE").Name,
                    Language = asiaPayConfig.FirstOrDefault(t => t.Code == "ASIAPAY_CONFIG_LANGUAGE").Name,
                    PayMethod = asiaPayConfig.FirstOrDefault(t => t.Code == "ASIAPAY_CONFIG_PAYMETHOD").Name,
                    SecureHashSecret = asiaPayConfig.FirstOrDefault(t => t.Code == "ASIAPAY_CONFIG_SECURE_HASH_SECRET").Name
                };
            }


            return result;
        }
        private Dragonpay GetDragonpayConfig()
        {
            List<Reference> dragonPayConfig = _referenceRepository.GetByReferenceTypeCode("DRAGONPAY_CONFIG").ToList();
            Dragonpay result = null;

            if (dragonPayConfig.Any())
            {
                result = new Dragonpay()
                {
                    MerchantId = dragonPayConfig.FirstOrDefault(t => t.Code == "DRAGONPAY_CONFIG_MERCHANTID").Name,
                    Ccy = dragonPayConfig.FirstOrDefault(t => t.Code == "DRAGONPAY_CONFIG_CCY").Name,
                    Password = dragonPayConfig.FirstOrDefault(t => t.Code == "DRAGONPAY_CONFIG_PASSWORD").Name
                };
            }


            return result;
        }

        public async Task<bool> CheckLotIfAvailable(String lotIdKey, String projectCode)
        {
            Boolean result = false;

            string lotInfoURL = String.Format("api/Reference/GetLot?id={0}&projectCode={1}", lotIdKey, projectCode);
            LotViewModel lotData = await APIHandler.GetPMSItem<LotViewModel>(lotInfoURL);
            if (lotData.IsSomething())
            {
                result = lotData.LotStatusName.ToUpper() == "AVAILABLE";
            }

            return result;
        }

        private void SetPDFAsEmailAttachment(String html, String fileName, MemoryStream pdfStream, out EmailAttachmentViewModel emailAttachment)
        {
            HtmlToPdf converter = new HtmlToPdf();

            PdfDocument doc = converter.ConvertHtmlString(html);

            doc.Save(pdfStream);
            pdfStream.Position = 0;

            doc.Close();

            emailAttachment = new EmailAttachmentViewModel()
            {
                MemoryStream = pdfStream,
                FileName = fileName
            };
        }

        private String SetCasketForm(IntermentAppointment model)
        {

            String path = HttpContext.Current.Request.Url.GetLeftPart(UriPartial.Authority);

            StringBuilder htmlString = new StringBuilder(" <html>");
            htmlString.Append("<body style='padding: 50px; width: 1366px; font-size: 25px; font-family: Calibri;'>");
            htmlString.Append("<center><strong>CASKET MEASUREMENT FORM</strong></center>");
            htmlString.Append($"<div> <div style='float: left; width:80%;margin-bottom: 10px;'> <img src='http://portal.forestlakeparks.com/Content/images/logo.png' style='width:120px;' /> <!--<h1 style='margin: 0;'>ForestLake</h1>--> </div> <div style='float: right; width:20%;margin-bottom: 10px;'> <label>Date:</label><label> { String.Format("{0} {1}", model.DateOfAppointment.ToString("MM/dd/yyyy"), model.TimeOfAppointment) } <hr style='margin-bottom: 9px;'></label> </div> </div>");
            htmlString.Append($"<div style='float: left; width: 30%;'> <strong>NAME OF THE DECEASED:</strong> </div> <div style='float: left; width: 70%;'> <label> { model.NameOfDeceased } <hr style='margin-top:5px;'></label> </div> <div style='float: left; width: 30%;'> <strong>SERVICING FUNERAL HOMES:</strong> </div> <div style='float: left; width: 70%;'> <label> { model.FuneralHomeName } <hr style='margin-top:5px;'></label> </div> <div style='float: left; width: 30%;'> <strong>ADDRESS:</strong> </div> <div style='float: left; width: 70%;'> <label> { model.FuneralHomeAddress } <hr style='margin-top:5px;'></label> </div> <div style='float: left; width: 30%;'> <strong>CONTACT NUMBER:</strong> </div> <div style='float: left; width: 20%;'> <label> { model.FuneralContactNo } <hr style='margin-top:5px;'></label> </div> <div style='float: right; width: 20%;'> <label> &nbsp; <hr style='margin-top:5px;'></label> </div> <div style='float: right; width: 30%;'> <strong style='float: right; margin-right:20px;'>IO NUMBER:</strong> </div>");
            htmlString.Append("<div style='float: left; width:100%;margin-bottom: 20px;'></div>");
            htmlString.Append("<center style='float: left; width: 100%'> <table style='width: 100%;border-collapse: collapse; font-size:20px;'> <tr> <th style='background-color:#99cc66; padding: 10px; border:2px solid black;' colspan='4'><center>TO BE FILLED UP BY SERVICING FUNERAL HOMES</center></th> </tr> <tr> <th style='padding: 10px; border:2px solid black;' colspan='4'> <center>ACTUAL COFFIN SIZE (INCLUDING ACCESSORIES AND HANDLES)</center> </th> </tr> <tr> <td style='border: 2px solid black; padding: 10px;'>&nbsp</td> <td style='border: 2px solid black; padding: 10px;'><strong>CM</strong></td> <td style='border: 2px solid black; padding: 10px;'><strong>INCHES</strong></td> <td style='border: 2px solid black; padding: 10px;'><strong>FORESTLAKE VERIFICATION</strong></td> </tr> <tr> <td style='border: 2px solid black; padding: 10px;'><strong>LENGTH</strong></td> <td style='border: 2px solid black; padding: 10px;'></td> <td style='border: 2px solid black; padding: 10px;'></td> <td style='border: 2px solid black; padding: 10px;'></td> </tr> <tr> <td style='border: 2px solid black; padding: 10px;'><strong>WIDTH</strong></td> <td style='border: 2px solid black; padding: 10px;'></td> <td style='border: 2px solid black; padding: 10px;'></td> <td style='border: 2px solid black; padding: 10px;'></td> </tr> <tr> <td style='border: 2px solid black; padding: 10px; padding: 10px;'><strong>HEIGHT</strong></td> <td style='border: 2px solid black; padding: 10px;'></td> <td style='border: 2px solid black; padding: 10px;'></td> <td style='border: 2px solid black; padding: 10px;'></td> </tr> </table> </center>");
            htmlString.Append("<div style='float: left; width:100%;margin-bottom: 20px;'></div>");
            htmlString.Append($"<div style='float: left; width:100%;'> <div style='float: left; width: 20%;'> <label>Special Handling, if any: </strong> </div> <div style='float: left; width: 80%;'> <label> &nbsp; <hr style='margin-top:5px;'></label> </div> </div> <div style='float: left; width:100%;margin-bottom: 10px;'></div> <div style='float: left; width:100%;'> <i>I hereby certify that the above are the actual measurment of the coffin/casket used by the decedent.</i> </div> <div style='float: left; width:100%;margin-bottom: 20px;'></div> <div style='float: left; width:100%;'> <strong>Actual measurement done by:</strong> </div> <div style='float: left; width:100%;margin-bottom: 30px;'></div> <div> <div style='float: left; width:30%;margin-bottom: 20px;'> <hr> <label>Servicing Mortuary Representative</label><br> <label>Printed Name and Signature</label> </div> <div style='float: left; width:40%;margin-bottom: 20px;'> </div> <div style='float: left; width:30%;margin-bottom: 20px;'> <hr> <label>Family Member/Authorized Representative</label><br> <label>Printed Name and Signature</label> </div> </div> <div style='float: left; width:100%;margin-bottom: 20px;'></div> <div style='float: left; width:100%;'> <hr style='border-bottom: 10px double black;'> </div> <div style='float: left; width:100%;margin-bottom: 20px;'></div>");
            htmlString.Append("<div style='float: left; width:100%;'> <center><strong>VAULT SPECIFICATIONS</strong></center> </div>");
            htmlString.Append("<div style='float: left; width:100%;margin-bottom: 20px;'></div>");
            htmlString.Append("<div style='float: left; width:100%;'> <label>1. Forest Lake will provide a concrete vault with the following specifications</label> <center style='float: left; width: 100%'> <table style='width: 100%;border-collapse: collapse; font-size: 20px;'> <tr> <th style='padding: 5px; border:2px solid black;'> <center><strong>TYPE</strong></center> </th> <th style='padding: 5px; border:2px solid black;' colspan='3'> <center><strong>INNER</strong></center> </th> <th style='padding: 5px; border:2px solid black;' colspan='3'> <center><strong>OUTER</strong></center> </th> </tr> <tr> <td style='border: 2px solid black; padding: 5px;'>&nbsp</td> <td style='border: 2px solid black; padding: 5px;'>LENGTH (cm)</td> <td style='border: 2px solid black; padding: 5px;'>WIDTH (cm) </td> <td style='border: 2px solid black; padding: 5px;'>HEIGHT (cm) </td> <td style='border: 2px solid black; padding: 5px;'>LENGTH (cm)</td> <td style='border: 2px solid black; padding: 5px;'>WIDTH (cm) </td> <td style='border: 2px solid black; padding: 5px;'>HEIGHT (cm) </td> </tr> <tr> <td style='border: 2px solid black; padding: 5px;'>BONE/BABY</td> <td style='border: 2px solid black; padding: 5px;'>81</td> <td style='border: 2px solid black; padding: 5px;'>48</td> <td style='border: 2px solid black; padding: 5px;'>72</td> <td style='border: 2px solid black; padding: 5px;'>91</td> <td style='border: 2px solid black; padding: 5px;'>58</td> <td style='border: 2px solid black; padding: 5px;'>49.5</td> </tr> <tr> <td style='border: 2px solid black; padding: 5px;'>ADULT</td> <td style='border: 2px solid black; padding: 5px;'>220</td> <td style='border: 2px solid black; padding: 5px;'>83</td> <td style='border: 2px solid black; padding: 5px;'>71</td> <td style='border: 2px solid black; padding: 5px;'>230</td> <td style='border: 2px solid black; padding: 5px;'>93</td> <td style='border: 2px solid black; padding: 5px;'>78.5</td> </tr> <tr> <td style='border: 2px solid black; padding: 5px;'>OVERSIZED</td> <td style='border: 2px solid black; padding: 5px;'>220</td> <td style='border: 2px solid black; padding: 5px;'>86</td> <td style='border: 2px solid black; padding: 5px;'>83</td> <td style='border: 2px solid black; padding: 5px;'>230</td> <td style='border: 2px solid black; padding: 5px;'>96</td> <td style='border: 2px solid black; padding: 5px;'>90.5</td> </tr> </table> </center> </div>");
            htmlString.Append("<div style='float: left; width:100%;margin-bottom: 20px;'></div>");
            htmlString.Append("<div style='float: left; width:100%;'> <label>2. Based on the dimension, maximum coffin size including handle and accessories are as follows:</label> <div style='float: left; width: 100%'> <table style='width: 60%;border-collapse: collapse; font-size: 20px;'> <tr> <th style='padding: 5px; border:2px solid black;' colspan='3'> <center><strong>COFFIN SIZE</strong></center> </th> </tr> <tr> <td style='border: 2px solid black; padding: 5px;'>LENGTH (cm)</td> <td style='border: 2px solid black; padding: 5px;'>WIDTH (cm) </td> <td style='border: 2px solid black; padding: 5px;'>HEIGHT (cm) </td> </tr> <tr> <td style='border: 2px solid black; padding: 5px;'>208</td> <td style='border: 2px solid black; padding: 5px;'>74</td> <td style='border: 2px solid black; padding: 5px;'>66</td> </tr> </table> </div> </div>");
            htmlString.Append("<div style='float: left; width:100%;margin-bottom: 20px;'></div>");
            htmlString.Append("<div style='float: left; width:100%;'> <label> 3. The family is responsible for notifying Forest Lake on the actual size of the coffin as certified by the servicing mortuary </label> </div> <div style='float: left; width:100%;margin-bottom: 10px;'></div> <div style='float: left; width:100%;'> <label> 4. If the actual coffin size exceeds the maximum size as indicated above, the family shall notify Forest Lake not later than 2 days before the date of interment. An oversized vault shall be provided upon payment of corresponding adjustment </label> </div> <div style='float: left; width:100%;margin-bottom: 10px;'></div> <div style='float: left; width:100%;'> <label> 5. Forest lake reserves the right to delay, postpone, or reschedule the interment as a result of error or delay in the advise of coffin size. Client shall hold Forest Lake free from any liability arising from this </label> </div> <div style='float: left; width:100%;margin-bottom: 50px;'></div> <div> <div style='float: left; width:70%;margin-bottom: 20px;'> <i>CONFORME</i> </div> <div style='float: left; width:30%;margin-bottom: 20px;' align='right'> <label>Attachment 3</label><br> <label>FL-03-OP-012</label><br> <label>Issue Date: July 1,2019</label><br> </div> </div> <div style='float: left; width:100%;margin-bottom: 1px;'></div> <div> <div style='float: left; width:30%;margin-bottom: 20px;'> <hr> <label><strong>Family member / Authorized Representative</strong></label><br> <label>Printed Name and Signature</label> </div> </div>");

            htmlString.Append("</body>");
            htmlString.Append("</html> ");

            return htmlString.ToString();
        }

        private String SetAppointmentDetailForm(IntermentAppointment model)
        {
            String path = HttpContext.Current.Request.Url.GetLeftPart(UriPartial.Authority);

            StringBuilder htmlString = new StringBuilder(" <html>");

            htmlString.Append("<body style='padding: 50px; width: 1366px; font-size: 25px; font-family: Calibri;'>");
            htmlString.Append($"<div style='float: left; width:100%;'><img src='http://portal.forestlakeparks.com/Content/images/logo.png' style='width:200px;' /></div>");
            htmlString.Append($"<div style='float: left; width:80%;'><h3 style='margin:0'>Reference #: <strong>{ model.ReferenceNo }</strong></h3></div><div style='float: left; width:20%;'><h3 style='margin:0; float: right;'>Status: <strong>{ model.Status.Name }</strong></h3></div>");
            htmlString.Append("<div style='float: left; width:100%;'><hr style='border-bottom: 2px solid black;'></div>");
            htmlString.Append($"<div style='float: left; width: 100%'><div style='float: left; width: 10%; margin-bottom: 10px;'><strong>Contract:</strong></div><div style='float: left; width: 40%; margin-bottom: 10px;'><label>{ model.PANo }</label></div><div style='float: left; width: 10%; margin-bottom: 10px;'><strong>Lot:</strong></div><div style='float: left; width: 40%; margin-bottom: 10px;'><label>{ model.LotDescription }</label></div></div>");
            htmlString.Append($"<div style='float: left; width: 100%'><div style='float: left; width: 10%; margin-bottom: 10px;'><strong>Project:</strong></div><div style='float: left; width: 40%; margin-bottom: 10px;'><label> { model.ProjectDescription } </label></div><div style='float: left; width: 10%; margin-bottom: 10px;'><strong>Balance:</strong></div><div style='float: left; width: 40%; margin-bottom: 10px;'><label>{ model.Balance.ToString("#,##0.00") }</label></div></div>");
            htmlString.Append($"<div style='float: left; width: 100%'><div style='float: left; width: 25%; margin-bottom: 10px;'><strong>Appointment Date & Time:</strong></div><div style='float: left; width: 75%; margin-bottom: 10px;'><label>{ String.Format("{0} {1}", model.DateOfAppointment.ToString("MM/dd/yyyy"), model.TimeOfAppointment) }</label></div></div>");
            htmlString.Append("<div style='float: left; width:100%;margin-bottom: 20px;'></div>");
            htmlString.Append("<center style='float: left; width: 100%'><table style='width: 100%;border-collapse: collapse; font-size: 20px;'><tr><th style='padding: 10px; border:2px solid black;'><center>Interment Services</center></th><th style='padding: 10px; border:2px solid black;'><center>Amount</center></th></tr>");

            foreach (var item in model.IntermentFees)
            {
                htmlString.Append($"<tr><td style='border: 2px solid black; padding: 10px;'> { item.NameOfFee } </td><td style='border: 2px solid black; padding: 10px;' align='right'> { item.Amount.ToString("#,##0.00") } </td></tr>");
            }

            htmlString.Append("</table></center>");
            htmlString.Append("<div style='float: left; width:100%;margin-bottom: 20px;'></div>");
            htmlString.Append($"<div style='float: left; width:100%;'><div style='float: left; width: 5%;'><strong>Note:</strong></div><div style='float: left; width: 95%;'><label> { model.Note } </label></div></div>");
            htmlString.Append("<div style='float: left; width:100%;'><hr style='border-bottom: 2px solid black;'></div>");
            htmlString.Append($"<div style='float: left; width:100%; margin-bottom: 20px;'><strong>Deceased Information</strong></div><div style='float: left; width: 100%'><div style='float: left; width: 12%; margin-bottom: 10px;'><strong>Name: </strong></div><div style='float: left; width: 18%; margin-bottom: 10px;'><label>{ model.NameOfDeceased }</label></div><div style='float: left; width: 25%; margin-bottom: 10px;'><strong>Date of Desired Interment:</strong></div><div style='float: left; width: 15%; margin-bottom: 10px;'><label>{model.DateOfInterment.ToString("MM/dd/yyyy")}</label></div><div style='float: left; width: 18%; margin-bottom: 10px;'><strong>Authorized Person:</strong></div><div style='float: left; width: 12%; margin-bottom: 10px;'><label>{ model.AuthorizedPerson }</label></div></div><div style='float: left; width: 100%'><div style='float: left; width: 12%; margin-bottom: 10px;'><strong>Date of Birth: </strong></div><div style='float: left; width: 18%; margin-bottom: 10px;'><label>{ model.DateOfBirth.ToString("MM/dd/yyyy") }</label></div><div style='float: left; width: 25%; margin-bottom: 10px;'><strong>Date of Death:</strong></div><div style='float: left; width: 15%; margin-bottom: 10px;'><label>{ model.DateOfDeath.ToString("MM/dd/yyyy") }</label></div><div style='float: left; width: 5%; margin-bottom: 10px;'><strong>Age:</strong></div><div style='float: left; width: 25%; margin-bottom: 10px;'><label>{ (model.DateOfDeath.Year - model.DateOfBirth.Year) }</label></div></div>");
            htmlString.Append($"<div style='float: left; width:100%;'><hr style='border-bottom: 2px solid black;'></div>");
            htmlString.Append($"<div style='float: left; width:100%; margin-bottom: 20px;'><strong>Marble Details</strong></div><div style='float: left; width: 100%'><div style='float: left; width: 10%; margin-bottom: 10px;'><strong>Epitaph:</strong></div><div style='float: left; width: 40%; margin-bottom: 10px;'><label>{ (model.EpitaphText == "IN_LOVING_MEMORY" ? "In loving Memory" : "Forever in our Hearts") }</label></div><div style='float: left; width: 10%; margin-bottom: 10px;'><strong>Character:</strong></div><div style='float: left; width: 40%; margin-bottom: 10px;'><label> { model.MarbleCharacter.ToUpper() } </label></div></div><div style='float: left; width: 100%; margin-bottom: 20px;'><div style='float: left; width: 10%; margin-bottom: 10px;'><strong>Message:</strong></div><div style='float: left; width: 90%; margin-bottom: 10px;'><label>{ model.MarbleMessage }</label></div></div>");
            htmlString.Append($"<div style='float: left; width: 100%'><div style='background-image:url(http://portal.forestlakeparks.com/Content/images/marblewhite.jpg); height: 350px; width: 650px; margin-left: auto; margin-right: auto; padding: 25px; font-size: 40px;'><img src='{ String.Format("{0}/Content/Images/{1}.png", model.MarbleCharacter) }' style='position: absolute; width: 50px;'><center><label style='font-family: Edwardian Script ITC;'>{ (model.EpitaphText == "IN_LOVING_MEMORY" ? "In loving Memory" : "Forever in our Hearts") }</label><br><label style='font-family: Calibri;'>{ model.NameOfDeceased }</label><br><label style='font-family: Calibri; font-size: 25px;'> { String.Format("{0} - {1}", model.DateOfBirth.ToString("MM/dd/yyyy"), model.DateOfDeath.ToString("MM/dd/yyyy")) } </label><br><label style='font-family: Edwardian Script ITC;'>{ model.MarbleMessage }</label></center></div></div>");
            htmlString.Append($"<div style='float: left; width:100%;'><hr style='border-bottom: 2px solid black;'></div>");
            htmlString.Append($"<div style='float: left; width:100%; margin-bottom: 20px;'><strong>Funeral Home Details</strong></div><div style='float: left; width: 100%'><div style='float: left; width: 10%; margin-bottom: 10px;'><strong>Name:</strong></div><div style='float: left; width: 40%; margin-bottom: 10px;'><label>{ model.FuneralHomeName }</label></div><div style='float: left; width: 10%; margin-bottom: 10px;'><strong>Contact No:</strong></div><div style='float: left; width: 40%; margin-bottom: 10px;'><label>{model.FuneralContactNo}</label></div></div><div style='float: left; width: 100%; margin-bottom: 20px;'><div style='float: left; width: 10%; margin-bottom: 10px;'><strong>Address:</strong></div><div style='float: left; width: 90%; margin-bottom: 10px;'><label>{ model.FuneralHomeAddress }</label></div></div>");

            htmlString.Append("</body>");
            htmlString.Append("</html> ");

            return htmlString.ToString();
        }

        public Boolean SaveImageToPath(HttpPostedFile file, String fileName, String serverPath, out string message)
        {
            Boolean isSuccess = false;
            message = String.Empty;
            try
            {
                if (file.IsSomething())
                {

                    String path = Path.Combine(serverPath, String.Concat(fileName, ".png"));
                    file.SaveAs(path);

                    isSuccess = true;
                }
                else
                {
                    message = "File not found. Try to refresh the page and upload the image again.";
                }
            }
            catch (Exception ex)
            {
                message = ex.Message;
            }

            return isSuccess;
        }
        public Boolean SaveFileToPath(HttpPostedFile file, String fileName, String serverPath, out string message)
        {
            Boolean isSuccess = false;
            message = String.Empty;
            try
            {
                if (file.IsSomething())
                {

                    String path = Path.Combine(serverPath, String.Concat(fileName));
                    file.SaveAs(path);

                    isSuccess = true;
                }
                else
                {
                    message = "File not found. Try to refresh the page and upload the image again.";
                }
            }
            catch (Exception ex)
            {
                message = ex.Message;
            }

            return isSuccess;
        }

        [HttpGet]
        public MessageResponse CheckCustomerIfHasNull()
        {
            MessageResponse result = new MessageResponse();
            User user = _userRepository.GetById(WebAuthObject.AuthenticatedUser.UI);
            Customer customer = _customerRepository.GetById(user.Id);

            //Check if customer is not null or empty
            if (String.IsNullOrEmpty(customer.CivilStatusIdKey))
            {
                result.NoCivilStatus = true;
            }
            if (String.IsNullOrEmpty(customer.NationalityIdKey))
            {
                result.NoNationality = true;
            }
            if (String.IsNullOrEmpty(customer.Gender))
            {
                result.NoGender = true;
            }
            if (String.IsNullOrEmpty(customer.ProvinceIdKey))
            {
                result.NoProvince = true;
            }
            if (String.IsNullOrEmpty(customer.TownCityIdKey))
            {
                result.NoCity = true;
            }
            if (String.IsNullOrEmpty(customer.BarangayIdKey))
            {
                result.NoBarangay = true;
            }
            if (String.IsNullOrEmpty(customer.PostalAddressTypeIdKey))
            {
                result.NoPostalAddress = true;
            }
            if (String.IsNullOrEmpty(customer.PlaceOfBirth))
            {
                result.NoPlaceOfBirth = true;
            }

            return result;
        }
        public Customer GetCustomerUsingUsername()
        {
            Customer result = new Customer();
            result = _customerRepository.GetByUsername(WebAuthObject.AuthenticatedUser.UN);

            if (String.IsNullOrEmpty(result.CivilStatusIdKey))
            {
                result.CivilStatusIdKey = "";
            }
            if (String.IsNullOrEmpty(result.NationalityIdKey))
            {
                result.NationalityIdKey = "";
            }
            if (String.IsNullOrEmpty(result.Gender))
            {
                result.Gender = "";
            }
            if (String.IsNullOrEmpty(result.ProvinceIdKey))
            {
                result.ProvinceIdKey = "";
            }
            if (String.IsNullOrEmpty(result.TownCityIdKey))
            {
                result.TownCityIdKey = "";
            }
            if (String.IsNullOrEmpty(result.BarangayIdKey))
            {
                result.BarangayIdKey = "";
            }
            if (String.IsNullOrEmpty(result.PostalAddressTypeIdKey))
            {
                result.PostalAddressTypeIdKey = "";
            }

            return result;
        }
        public MessageResponse UpdateCustomerMissingDetails([FromBody] Customer model)
        {
            MessageResponse result = new MessageResponse();

            Customer customer = _customerRepository.GetById(model.Id);
            if (customer.IsSomething())
            {
                customer.CivilStatusIdKey = model.CivilStatusIdKey;
                customer.NationalityIdKey = model.NationalityIdKey;
                customer.Gender = model.Gender;
                customer.ProvinceIdKey = model.ProvinceIdKey;
                customer.TownCityIdKey = model.TownCityIdKey;
                customer.BarangayIdKey = model.BarangayIdKey;
                customer.PostalAddressTypeIdKey = model.PostalAddressTypeIdKey;
                customer.PlaceOfBirth = model.PlaceOfBirth.ToUpper();

                result = _customerRepository.Update(customer);

                if (result.IsSuccessful)
                {
                    result.Messages.Add("Missing customer details supplied successfully.");
                }
                else
                {
                    result.Messages.Add("Missing customer details supplied unsuccessfully. Please contact system administrator immediately.");
                }
            }
            else
            {
                result.IsSuccessful = false;
                result.Messages.Add("User was not found in the database. Please re-login and try again.");
            }
            return result;
        }
        public async Task<PMSMessageResponse> PSC_UpdateCustomerInfo(PMSProspectModel model)
        {
            PMSMessageResponse response = new PMSMessageResponse();

            try
            {
                String updateProspectURL = "api/Reference/UpdateProspect_Portal";

                response = await APIHandler.PostToPMS<PMSMessageResponse>(updateProspectURL, model);
            }
            catch (Exception ex)
            {
                response.IsSuccess = false;
                LogUtility.WriteLog(LogUtility.Types.Exception, "PSC_UpdateCustomerInfo", ex.Message);
            }

            return response;
        }
        //public async Task<PMSMessageResponse> PSC_InsertCustomerInfo(String username)
        //{
        //    PMSMessageResponse response = new PMSMessageResponse();

        //    Customer customer = _customerRepository.GetByUsername(username);
        //    PMSProspectModel prospect = new PMSProspectModel(customer);

        //    try
        //    {
        //        String createProspectURL = "api/Reference/CreateProspect";

        //        response = await APIHandler.PostToPMS<PMSMessageResponse>(createProspectURL, prospect);
        //    }
        //    catch (Exception ex)
        //    {
        //        response.IsSuccess = false;
        //        LogUtility.WriteLog(LogUtility.Types.Exception, "PSC_UpdateCustomerInfo", ex.Message);
        //    }

        //    return response;
        //}

        //public async Task CreateSMSLogAndSendSMSMessage(SMSParam param)
        //{
        //    String messageTemplate = _referenceRepository.GetByReferenceCode(param.TemplateCode).Name;
        //    String message = "Hi! Welcome to myForestLake Customer Portal";

        //    if (param.TemplateCode == "SMS_TEMPLATE_SUCCESSFUL_REGISTRATION")
        //    {
        //        message = String.Format(messageTemplate, Environment.NewLine, param.CustomerName);
        //    }
        //    else if (param.TemplateCode == "SMS_TEMPLATE_FORGOT_PASSWORD" || param.TemplateCode == "SMS_TEMPLATE_CHANGE_PASSWORD")
        //    {
        //        message = String.Format(messageTemplate, Environment.NewLine, param.CustomerName, param.Password);
        //    }

        //    SMSResponse sMSResponse = await APIHandler.SendSMS(param.MobileNumber, message);
        //    if (sMSResponse.IsSomething())
        //    {
        //        SMSLog smsLog = new SMSLog()
        //        {
        //            SuccessCode = sMSResponse.success_code,
        //            Response = String.Concat(sMSResponse.response_code, " ", sMSResponse.response_string),
        //            MessageId = sMSResponse.message_id,
        //            MobileNumber = param.MobileNumber,
        //            UserId = WebAuthObject.AuthenticatedUser.IsSomething() ? WebAuthObject.AuthenticatedUser.UI : (int?)null
        //        };

        //        _smsLogRepository.Create(smsLog);
        //    }
        //}
        #endregion
    }
}
