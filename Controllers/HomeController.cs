using ForestLake.BPS.Repository.Implementation;
using ForestLake.BPS.Repository.Interface;
using ForestLake.BPS.Web.APIs;
using ForestLake.BPS.Web.Utilities;
using ForestLake.CoreLib;
using ForestLake.CoreLib.Helpers;
using ForestLake.CoreLib.Models;
using ForestLake.CoreLib.ViewModels;
using ForestLake.CoreLib.ViewModels.PMS;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using System.Web;
using System.Web.Mvc;
using System.Web.Security;

namespace ForestLake.BPS.Web.Controllers
{
    public class HomeController : BaseController
    {
        private readonly IUserRepository _userRepository;
        private readonly ICustomerRepository _customerRepository;
        private readonly ISocialMediaAccountRepository _socialMediaAccountRepository;
        private readonly IReferenceRepository _referenceRepository;
        private readonly IAppConfigRepository _appConfigRepository;

        public HomeController()
        {
            AppDbContext context = new AppDbContext();
            _userRepository = new UserRepository(context);
            _customerRepository = new CustomerRepository(context);
            _socialMediaAccountRepository = new SocialMediaAccountRepository(context);
            _referenceRepository = new ReferenceRepository(context);
            _appConfigRepository = new AppConfigRepository(context);

        }
        public ActionResult Index()
        {
            if (WebAuthObject.IsAuthDataNotNull && WebAuthObject.IsAuthenticated)
            {
                //String getProspectByEmailURL = String.Format("api/Reference/GetProspectByName?email={0}&paNo={1}&projectCode={2}&firstName={3}&lastName={4}&birthdate={5}&mobileNo={6}", String.Empty, String.Empty, "BAC", "BOGART", "CUZ", "1991-05-25 00:00:00.000", "639165586408");

                //ExistingCustomerViewModel prospectData = await APIHandler.GetPMSItem<ExistingCustomerViewModel>(getProspectByEmailURL);

                //if (prospectData.IsNothing())
                //{
                //    ViewBag.CheckCustomer = "WALAAAAAAAAAAAA";
                //}
                //else
                //{
                //    ViewBag.CheckCustomer = "MERON";
                //}

                User user = _userRepository.GetById(WebAuthObject.AuthenticatedUser.UI);
                ViewBag.IsFirstLogin = user.IsFirstLogIn.ToString();
                ViewBag.ProjectCodes = user.ProjectCodes;
                user.IsFirstLogIn = false;
                _userRepository.Update(user);

                return View();
            }
            return RedirectToAction("Login", "Public");
        }
        public ActionResult MyAccount()
        {

            User user = _userRepository.GetById(WebAuthObject.AuthenticatedUser.UI);
            String projectCodes = String.Empty;
            if (user.IsSomething())
            {
                projectCodes = user.ProjectCodes;
            }

            ViewBag.ProjectCodes = projectCodes;

            //string body = EmailSender.createEmailBody("Jayson", DateTime.Now, "TEST PA", "TEST REFERENCE", "PHP 999,999");
            //List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
            //await EmailSender.SendMailAsync(body, "FORMATTED EMAIL", "jrmencidor@forestlakeparks.com", attachments);
            return View();
        }


        public ActionResult AccountSettings()
        {
            return View();
        }
        public ActionResult PrivacyPolicy()
        {
            return View();
        }

        public ActionResult ChangePassword()
        {
            return View();
        }

        public ActionResult Soa(DateTime cutOffDate, String paNo, String projectCode, String status)
        {
            if (cutOffDate.IsSomething() && paNo.IsSomething() && projectCode.IsSomething())
            {
                return View();
            }

            return RedirectToAction("MyAccount", "Home");
        }

        public ActionResult CompleteRegistration()
        {
            return View();
        }

        //public async System.Threading.Tasks.Task<ActionResult> OpenDocument(String pa, String type, String pc)
        //{
        //    //try
        //    //{
        //    //    if (pa.IsSomething() && type.IsSomething() && pc.IsSomething())
        //    //    {
        //    //        Customer customer = WebAuthObject.AuthenticatedUser.IsSomething() ? _customerRepository.GetById(WebAuthObject.AuthenticatedUser.UI) : null;
        //    //        if (customer.IsSomething())
        //    //        {
        //    //            string contractInfoURL = String.Format("api/Reference/GetContractOtherInfo?paNo={0}&projectCode={1}", pa, pc);
        //    //            OtherInfoViewModel otherInfo = await APIHandler.GetPMSItem<OtherInfoViewModel>(contractInfoURL);

        //    //            if (otherInfo.IsSomething() && otherInfo.EmailAddress == customer.EmailAddress)
        //    //            {
        //    //                var path = String.Format("{0}\\{1}\\", "C:\\Files", type.ToUpper());

        //    //                String fileName = String.Empty;

        //    //                switch (type)
        //    //                {
        //    //                    case "BAF":
        //    //                        fileName = String.Concat(pa, " - BAF.pdf");
        //    //                        break;
        //    //                    case "PA":
        //    //                        fileName = String.Concat(pa, " - PURCHASE AGREEMENT FORM.pdf");
        //    //                        break;
        //    //                    case "CO":
        //    //                        fileName = String.Concat(pa, ".pdf");
        //    //                        break;
        //    //                    default:
        //    //                        break;
        //    //                }

        //    //                if (WebAuthObject.IsProductionStage)
        //    //                {
        //    //                    //For the meantime only
        //    //                    path = String.Format("{0}\\{1}\\", "C:\\Files", type.ToUpper());


        //    //                    //--Uncomment Below for PROD
        //    //                    //AppConfig appConfig = _appConfigRepository.GetCode("SERVER_FILE_PATH");
        //    //                    //path = String.Format("{0}\\{1}\\", appConfig.Value, type.ToUpper());

        //    //                    //using (new Impersonator("mtocana", "WORKGROUP", "Mto12042019"))
        //    //                    //{
        //    //                    //    if (System.IO.File.Exists(String.Concat(path, fileName)))
        //    //                    //    {
        //    //                    //        return new FilePathResult(String.Concat(path, fileName), "application/pdf");
        //    //                    //    }
        //    //                    //}
        //    //                }


        //    //                if (System.IO.File.Exists(String.Concat(path, fileName)))
        //    //                {
        //    //                    return new FilePathResult(String.Concat(path, fileName), "application/pdf");
        //    //                }
        //    //            }

        //    //        }

        //    //    }
        //    //}
        //    //catch (Exception ex)
        //    //{
        //    //    LogUtility.WriteLog(LogUtility.Types.Exception, "Open Document", ex.Message);
        //    //}

        //    return View();
        //}


        public async System.Threading.Tasks.Task<FileResult> OpenDocument(String pa, String type, String pc)
        {
            try
            {
                if (pa.IsSomething() && type.IsSomething() && pc.IsSomething())
                {
                    if (WebAuthObject.AuthenticatedUser.IsSomething())
                    {
                        Customer customer = _customerRepository.GetById(WebAuthObject.AuthenticatedUser.UI);

                        if (customer.IsSomething())
                        {
                            var formattedPA = Helpers.GetNumericPANo(pa);
                            
                            ExistingCustomerViewModel pmsCustomer = await APIHandler.GetPMSItem<ExistingCustomerViewModel>(String.Format("api/Reference/GetProspectByName?email={0}&paNo={1}&projectCode={2}&firstName={3}&lastName={4}&birthdate={5}&mobileNo={6}", String.Empty, formattedPA, pc, customer.FirstName, customer.LastName, customer.Birthdate, customer.MobileNumber));

                            if (pmsCustomer.IsSomething())
                            {
                                var path = String.Format("{0}\\{1}\\", "C:\\Files_TEST", type.ToUpper());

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

                                if (WebAuthObject.IsProductionStage)
                                {
                                    //For the meantime only
                                    path = String.Format("{0}\\{1}\\", "C:\\Files", type.ToUpper());


                                    //--Uncomment Below for PROD
                                    AppConfig appConfig = _appConfigRepository.GetCode("SERVER_FILE_PATH");
                                    path = String.Format("{0}\\{1}\\", appConfig.Value, type.ToUpper());

                                    using (new Impersonator("mtocana", "WORKGROUP", "Mto12042019"))
                                    {
                                        if (System.IO.File.Exists(String.Concat(path, fileName)))
                                        {
                                            return new FilePathResult(String.Concat(path, fileName), "application/pdf");
                                        }
                                    }
                                }


                                if (System.IO.File.Exists(String.Concat(path, fileName)))
                                {
                                    return new FilePathResult(String.Concat(path, fileName), "application/pdf");
                                }
                            }
                            
                        }
                    }

                   

                }
            }
            catch (Exception ex)
            {
                LogUtility.WriteLog(LogUtility.Types.Exception, "Open Document", ex.Message);
            }

            return null;
        }

        public ActionResult About()
        {
            return View();
        }

        public ActionResult LawnLot()
        {
            return View();
        }

        public ActionResult LegacyEstate()
        {
            return View();
        }

        public ActionResult Interment()
        {
            return View();
        }

        public ActionResult Contact()
        {
            return View();
        }
        public ActionResult Guide()
        {
            return View();
        }

        public ActionResult MyProfile()
        {
            return View();
        }
        public ActionResult PaymentOption()
        {
            return View();
        }

        [HttpPost]
        public async System.Threading.Tasks.Task<JsonResult> CompleteRegistration([System.Web.Http.FromBody]CustomerProfileViewModel model)
        {
            MessageResponse result = new MessageResponse();

            try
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

                if (_customerRepository.CheckIfEmailExists(model.EmailAddress, model.Id) && !model.IsCustomerExisting)
                {
                    result.Messages.Add("Email Address already exist in our records.");
                }
                if (_userRepository.CheckIfUsernameExists(model.Username, model.Id))
                {
                    result.Messages.Add("Username already exist in our records.");
                }
                if(_customerRepository.CheckIfMobileNoExists(model.MobileNumber, model.Id))
                {
                    result.Messages.Add("Mobile Number already exist in our records.");
                }
                else
                {
                    String projectCodes = String.Empty;
                    Guid pmsProspectId = Guid.Empty;
                    String pmsProspectKey = String.Empty;

                    if (model.IsCustomerExisting)
                    {
                        model.PANo = Helpers.CompletePANo(model.PANo);

                        //ExistingCustomerViewModel pmsCustomer = await APIHandler.GetPMSItem<ExistingCustomerViewModel>(String.Format("api/Reference/GetProspectByName?email={0}&paNo={1}&projectCode={2}&firstName={3}&lastName={4}&birthdate={5}&mobileNo={6}", model.EmailAddress, model.PANo, model.Project, model.FirstName, model.LastName, model.Birthdate, model.MobileNumber));
                        ExistingCustomerViewModel pmsCustomer = await APIHandler.GetPMSItem<ExistingCustomerViewModel>(String.Format("api/Reference/GetProspectByName?email={0}&paNo={1}&projectCode={2}&firstName={3}&lastName={4}&birthdate={5}&mobileNo={6}", String.Empty, model.PANo, model.Project, model.FirstName, model.LastName, model.Birthdate, model.MobileNumber));

                        if (pmsCustomer.IsSomething())
                        {
                            projectCodes = model.Project;
                            pmsProspectId = pmsCustomer.Id;
                            pmsProspectKey = pmsCustomer.Key;

                            Customer existingCustomer = new Customer()
                            {
                                FirstName = pmsCustomer.FirstName,
                                MiddleName = pmsCustomer.MiddleName,
                                LastName = pmsCustomer.Surname,
                                MobileNumber = pmsCustomer.MobileNumber,
                                EmailAddress = pmsCustomer.EmailAddress,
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

                            CustomerProfileViewModel param = new CustomerProfileViewModel(existingCustomer);
                            param.Username = model.Username;
                            param.Password = model.Password;
                            model = param;


                        }
                        else
                        {
                            result.IsSuccessful = false;
                            result.Messages.Add("Account was not found in our records. If you want to verify your account you may use our Contact Us page.");
                            return Json(result);
                        }
                    }

                    if (WebAuthObject.AuthenticatedUser.IsSomething())
                    {
                        //Customer customer = _customerRepository.GetById(model.Id);

                        Customer customer = _customerRepository.GetByUserId(WebAuthObject.AuthenticatedUser.UI);

                        if (customer.IsSomething())
                        {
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
                            customer.Birthdate = model.Birthdate;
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
                            customer.MobileNumber = model.MobileNumber;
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

                            customer.User.Username = model.Username;
                            customer.User.PasswordHash = Cryptography.GetMd5Hash(String.Concat(Cryptography.Encrypt(customer.User.Username, true), Cryptography.Encrypt(model.Password, true)));
                            customer.User.ProjectCodes = projectCodes;

                            result = _customerRepository.Update(customer);

                            String username = customer.User.Username;

                            if (result.IsSuccessful)
                            {
                                Reference socialMediaType = _referenceRepository.GetByReferenceCode("LOG_IN_FB");
                                SocialMediaAccount account = _socialMediaAccountRepository.GetByUser(customer.UserId, socialMediaType.Id);
                                if (account.IsSomething())
                                {
                                    account.IsRegistrationCompleted = true;
                                    _socialMediaAccountRepository.Update(account);
                                }

                                AuthenticationViewModel userVM = WebAuthObject.AuthenticatedUser;
                                userVM.RC = true;
                                Response.SetAuthCookieValues<AuthenticationViewModel>(username, false, String.Empty, true, 60, userVM);
                                result.Messages = new List<string>();
                                result.Messages.Add("Registration completed.");

                                if (pmsProspectId.IsSomething() && pmsProspectKey.IsSomething())
                                {
                                    PMSProspectModel pMSProspect = new PMSProspectModel()
                                    {
                                        Id = pmsProspectId,
                                        CompositeKey = pmsProspectKey,
                                        EmailAddress = model.EmailAddress,
                                        MobileNumber = model.MobileNumber,
                                        LastModifiedBy = WebAuthObject.AuthenticatedUser.UN,
                                        ProjectCode = model.Project
                                    };

                                    await PSC_UpdateCustomerInfo(pMSProspect);
                                }
                            }
                        }
                        else
                        {
                            result.Messages.Add("User was not found in the database. Please re-login and try again.");
                        }
                    }
                    else
                    {
                        result.Messages.Add("User was not found in the database. Please re-login and try again.");
                    }
                   
                }
            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                result.Messages.Add("Completion of registration failed. Please contact our support.");
                LogUtility.WriteLog(LogUtility.Types.Exception, "Complete Registration", ex.Message);
            }


            return Json(result);
        }

        [HttpGet]
        public ActionResult TestOnlinePayment()
        {
            PesoPayPaymentParam param = new PesoPayPaymentParam()
            {
                MerchantId = "18071858",
                AmountToPay = 1,
                OrderRef = DateTime.Now.ToString("MM/dd/yyyy HH:mm:ss"),
                CurrCode = "608",
                MPSMode = "NIL",
                PayType = "N",
                Language = "E",
                PayMethod = "CC"
            };

            SHAPaydollarSecure sha1 = new SHAPaydollarSecure();
            param.SecureHash = sha1.generatePaymentSecureHash(param.MerchantId, param.OrderRef, param.CurrCode, param.AmountToPay.ToString(), param.PayType, "ZCEqLB5QhmFADwx2pERKEUAr2t7UPbrA");


            return View(param);
        }

        public ActionResult OtherInfo(String paNo, String pc)
        {
            if (paNo.IsSomething() && pc.IsSomething())
            {
                ViewBag.ProjectCode = pc;
                ViewBag.PANo = paNo;

                return View();
            }
            return RedirectToAction("MyAccount", "Home");
        }

        public ActionResult AgentModule()
        {
            if (WebAuthObject.AuthenticatedUser.IA)
            {
                User user = _userRepository.GetById(WebAuthObject.AuthenticatedUser.UI);
                String projectCodes = String.Empty;
                projectCodes = user.ProjectCodes;
                ViewBag.ProjectCodes = projectCodes;
                return View();
            }
            return RedirectToAction("Index", "Home");
        }

        public async System.Threading.Tasks.Task<PMSMessageResponse> PSC_UpdateCustomerInfo(PMSProspectModel model)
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

    }
}