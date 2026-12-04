using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using ForestLake.BPS.Repository.Implementation;
using ForestLake.BPS.Repository.Interface;
using ForestLake.BPS.Web.APIs;
using ForestLake.BPS.Web.Utilities;
using ForestLake.CoreLib.Configs;
using ForestLake.CoreLib.Helpers;
using ForestLake.CoreLib.Models;
using ForestLake.CoreLib.ViewModels;
using ForestLake.CoreLib.ViewModels.PaymentOptions;
using ForestLake.CoreLib.ViewModels.PMS;
using Newtonsoft.Json;
using SelectPdf;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;
using System.Drawing;

namespace ForestLake.BPS.Web.Areas.HeadOffice.Controllers
{
    public class AdministrationController : BaseController
    {
        //private PayPal.Api.Payment paypalpayment;

        private readonly IAppConfigRepository _appConfigRepository;
        private readonly IPaymentTransactionRepository _paymentTransactionRepository;
        private readonly ITempLotBookingRepository _tempLotBookingRepository;
        private readonly IUserRepository _userRepository;
        private readonly IIntermentAppointmentRepository _intermentAppointmentRepository;
        private readonly IReferenceRepository _referenceRepository;
        private readonly ICustomerRepository _customerRepository;
        //private readonly PayPal.Api.APIContext apiContext;
        private readonly IPaymentTransactionHeaderRepository _PaymentTransactionHeaderRepository;
        private readonly ICartDetailsRepository _CartDetailsRepository;
        private readonly ITempLotTransactionRepository _tempLotTransactionRepository;

        public AdministrationController()
        {
            //apiContext = PaypalConfiguration.GetAPIContext();
            AppDbContext context = new AppDbContext();
            _paymentTransactionRepository = new PaymentTransactionRepository(context);
            _tempLotBookingRepository = new TempLotBookingRepository(context);
            _intermentAppointmentRepository = new IntermentAppointmentRepository(context);
            _referenceRepository = new ReferenceRepository(context);
            _userRepository = new UserRepository(context);
            _customerRepository = new CustomerRepository(context);
            _appConfigRepository = new AppConfigRepository(context);
            _PaymentTransactionHeaderRepository = new PaymentTransactionHeaderRepository(context);
            _CartDetailsRepository = new CartDetailsRepository(context);
            _tempLotTransactionRepository = new TempLotTransactionRepository(context);
        }

        // GET: HeadOffice/Administration
        public ActionResult Index()
        {
            return View();
        }
        public ActionResult AppConfig()
        {
            return View();
        }
        public ActionResult ReferenceType()
        {
            return View();
        }
        public ActionResult Reference()
        {
            return View();
        }
        public ActionResult Role()
        {
            return View();
        }
        public ActionResult IntermentAppointmentApproval()
        {
            return View();
        }
        public ActionResult AppModule()
        {
            return View();
        }
        public ActionResult RoleAccess()
        {
            return View();
        }
        public ActionResult EmailConfig()
        {
            return View();
        }
        public ActionResult MyProfile()
        {
            return View();
        }
        public ActionResult ProjectClassification()
        {
            return View();
        }

        public ActionResult ChangePassword()
        {
            return View();
        }

        public ActionResult User()
        {
            return View();
        }

        public ActionResult CheckPSCloudUser()
        {
            return View();
        }

        public ActionResult CustomerLocation()
        {
            return View();
        }

        public ActionResult DragonpayCheckExpiredTransactions()
        {
            return View();
        }

        public ActionResult GlobalAgent()
        {
            return View();
        }
        public ActionResult ChangeSalesDate()
        {
            return View();
        }
        public ActionResult LaunchingTools()
        {
            return View();
        }
        public ActionResult LotBookingApprovedList()
        {
            return View();
        }
        public ActionResult VoucherCode()
        {
            return View();
        }
        public ActionResult FIndAgents()
        {
            return View();
        }
        public ActionResult CreateProspect()
        {
            return View();
        }
        public ActionResult PDFViewer()
        {
            ViewBag.FilePath = Request.QueryString["FilePath"];

            return View();
        }

        #region Re-issue Purchase Agreement and BAF
        private void DataFeedHandling(String statusCode, PaymentTransaction paymentTransaction, bool isCancelled)
        {
            paymentTransaction.Status = statusCode;
            if (isCancelled)
            {
                List<PaymentTransaction> paymentTransactions = new List<PaymentTransaction>();
                paymentTransactions.Add(paymentTransaction);
                _paymentTransactionRepository.Delete(paymentTransactions);
            }
            else
            {
                _paymentTransactionRepository.Update(paymentTransaction);
            }
        }
        public async Task<ActionResult> ReIssueTransactionReceipt()
        {
            var orderRef = Request.Params["OrderRef"];
            var status = "";
            var message = "";
            if (orderRef.IsSomething())
            {
                PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(orderRef);
                if (paymentTransaction.Status == null || paymentTransaction.Status == "0" || paymentTransaction.Status == "S")
                {
                    //send email to supervisors
                    String supervisorProjectCode = "SALES_ADMIN_" + paymentTransaction.ProjectCode;
                    Reference supervisorEmail = _referenceRepository.GetByReferenceCode(supervisorProjectCode);

                    String Message = String.Format(
                        "<html><label>Good Day, Sales Admin Supervisor!</label> <br/><br/> " +
                        "<label> " +
                        "Reference No: <b>{0}</b><br/> " +
                        "Amount: <b>{3}</b><br/> " +
                        "Date: <b>{1}</b><br/> " +
                        "Purchase Agreement Number: <b>{2}</b><br/><br/> " +
                        "<b style='color: red'>Please issue a VAT invoice as soon as you receive this email notification.</b><br/>" +
                        "If you have any questions and concerns, please don't hesitate to send an email or personal message on teams to any MIS staff.<br/><br/>" +
                        "Thank you and God bless,<br/> " +
                        "<b>MIS Team</b>" +
                        "</label> " +
                        "</html>",
                        paymentTransaction.OrderRef, paymentTransaction.CreatedDate.ToString("dddd, dd MMMM yyyy"), paymentTransaction.PurchaseAgreementNumber, paymentTransaction.Amount);
                    String EmailSubject = "VAT INVOICE ISSUANCE (CUSTOMER PORTAL ONLINE TRANSACTION)";
                    String EmailTo = supervisorEmail.Name;
                    await EmailSender.SendMailAsync(Message, EmailSubject, EmailTo, null);

                    if (paymentTransaction.PaymentFromId != 8)
                    {
                        DataFeedHandling("0", paymentTransaction, false);
                    }

                    //send notification to customer
                    Customer customer = _customerRepository.GetByUsername(paymentTransaction.CreatedBy);
                    if (customer.IsSomething())
                    {
                        String emailTo = customer.EmailAddress;
                        String emailSubject = "MyForestLake Customer Portal Notification";
                        string Htmlbody = EmailSender.soaEmailBody(customer.FullName, paymentTransaction.CreatedDate, paymentTransaction.PurchaseAgreementNumber, paymentTransaction.OrderRef, paymentTransaction.Amount.ToString("#,##.00"));
                        List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                        await EmailSender.SendMailAsync(Htmlbody, emailSubject, emailTo, attachments);

                        if (paymentTransaction.PaymentFromId != 8)
                        {
                            await SMSUtility.Send(new SMSParam()
                            {
                                TemplateCode = "SMS_SUCCESSFUL_SOA_PAYMENT",
                                Amount = paymentTransaction.Amount.ToString("#,##.00"),
                                PANo = paymentTransaction.PurchaseAgreementNumber.IsSomething() ? paymentTransaction.PurchaseAgreementNumber : String.Empty,
                                MobileNumber = customer.MobileNumber,
                                CustomerName = customer.FirstName,
                                UserId = customer.UserId,
                                ReferenceNo = paymentTransaction.OrderRef
                            });
                        }

                        status = "S";
                        message = "Transaction receipt was sent to the customer.";
                    }
                    else
                    {
                        status = "F";
                        message = "Transaction notification was not sent because no customer account was found.";
                    }
                }
                else
                {
                    status = "F";
                    message = "No transaction found in the records.";
                }

                ViewBag.Status = status;
                ViewBag.Message = message;
            }
            return View();
        }
        #endregion

        #region Re-issue Purchase Agreement and BAF
        public async Task<ProspectInfo> GetProspectInfo(TempLotBooking tempLotBooking)
        {
            ProspectInfo result = new ProspectInfo();

            var customer = tempLotBooking.Customer;
            BAFFormViewModel bAFFormViewModel = new BAFFormViewModel(customer);
            var host = WebAuthObject.PSCLocalApi;

            using (HttpClient client = new HttpClient())
            {
                var prospectParam = new ProspectInfoParam()
                {
                    PaymentPlanId = tempLotBooking.PaymentPlanId,
                    PaymentPlanKey = tempLotBooking.PaymentPlanKey,
                    AgentId = tempLotBooking.AgentId,
                    AgentKey = tempLotBooking.AgentKey,
                    LotId = tempLotBooking.LotId,
                    LotKey = tempLotBooking.LotKey,
                    CivilStatusId = ParseIdUtility.Id(customer.CivilStatusIdKey),
                    CivilStatusKey = ParseIdUtility.Key(customer.CivilStatusIdKey),
                    ProjectCode = tempLotBooking.ProjectCode
                };

                if (customer.ProvinceIdKey.IsSomething())
                {
                    prospectParam.ProvinceId = ParseIdUtility.Id(customer.ProvinceIdKey);
                    prospectParam.ProvinceKey = ParseIdUtility.Key(customer.ProvinceIdKey);
                }
                if (customer.TownCityIdKey.IsSomething())
                {
                    prospectParam.TownCityId = ParseIdUtility.Id(customer.TownCityIdKey);
                    prospectParam.TownCityKey = ParseIdUtility.Key(customer.TownCityIdKey);
                }
                if (customer.BarangayIdKey.IsSomething())
                {
                    prospectParam.BarangayId = ParseIdUtility.Id(customer.BarangayIdKey);
                    prospectParam.BarangayKey = ParseIdUtility.Key(customer.BarangayIdKey);
                }

                var customerInfoURL = String.Format("{0}/api/Reference/GetPortalCustomerInfo", host);
                var customerInfoParamJSON = JsonConvert.SerializeObject(prospectParam);
                var data = new StringContent(customerInfoParamJSON, Encoding.UTF8, "application/json");
                var response = await client.PostAsync(customerInfoURL, data);

                if (response.IsSuccessStatusCode)
                {
                    string jSONResult = response.Content.ReadAsStringAsync().Result;
                    result = JsonConvert.DeserializeObject<ProspectInfo>(jSONResult);

                }
            }

            return result;
        }
        private BAFResponse SetCustomerInfoBAF(TempLotBooking tempLotBooking, String paNo, Decimal lotPrice, ProspectInfo prospectInfo)
        {

            String htmlResult = String.Empty;
            BAFResponse formResult = new BAFResponse();
            var customer = tempLotBooking.Customer;

            BAFFormViewModel bafInfo = new BAFFormViewModel()
            {
                PANo = paNo,
                LastName = customer.LastName,
                FirstName = customer.FirstName,
                MiddleName = customer.MiddleName,
                ContactNo = customer.MobileNumber,
                HomeAddress = customer.Country == "PHL" ? String.Format("{0}, {1}, {2}, {3}", customer.Street, prospectInfo.Barangay, prospectInfo.TownCity, prospectInfo.Province) : customer.Street,
                //OfficeAddress = prospectInfo.EmployerProvince.IsSomething() ? String.Format("{0}, {1}, {2}, {3}", customer.EmployerStreet, prospectInfo.EmployerBarangay, prospectInfo.EmployerTownCity, prospectInfo.EmployerProvince) : "",
                OfficeAddress = "",
                Occupation = customer.Occupation,
                CivilStatus = prospectInfo.CivilStatus,
                BirthDate = customer.Birthdate.ToString("MM/dd/yyyy"),
                ContactPerson = customer.ContactLastName.IsSomething() ? String.Format("{0}, {1} {2}", customer.ContactLastName, customer.ContactFirstName, customer.ContactMiddleName) : "",
                ContactPersonNo = customer.ContactContactNumber,
                Relation = customer.ContactRelation,
                Area = prospectInfo.Area,
                TypeClass = prospectInfo.TypeClass,
                SectorBlock = prospectInfo.SectorBlock,
                LotNo = prospectInfo.LotNo,
                ContractPrice = lotPrice.ToString("#,##.00"),
                PaymentTerms = prospectInfo.PaymentPlan,
                AgentName = prospectInfo.AgentName
            };

            htmlResult = SetBAFForm(bafInfo);

            formResult.BAFFormHTML = htmlResult;
            formResult.PaymentPlan = bafInfo.PaymentTerms;

            return formResult;
        }
        private void SetPDFAsEmailAttachment3(String html, String fileName, String fileClassification, String fileType, String filePath, out EmailAttachmentViewModel emailAttachment, String Site)
        {
            var path = String.Format("{0}\\{1}\\", "C:\\Files_TEST", fileClassification);
            HtmlToPdf converter = new HtmlToPdf();
            PdfDocument doc = null;

            if (fileClassification == "PA")
            {
                converter.Options.PdfPageSize = PdfPageSize.Custom;
                converter.Options.PdfPageCustomSize = new SizeF(1160, 3100);
            }
            if (Site == "BAC" && fileClassification == "PA")
            {
                converter.Options.PdfPageSize = PdfPageSize.Custom;
                converter.Options.PdfPageCustomSize = new SizeF(1000, 2000);
            }

            try
            {
                //converter.Options.WebPageHeight = 6077;
                //converter.Options.WebPageWidth = 1526;

                doc = converter.ConvertHtmlString(html);
                if (WebAuthObject.IsProductionStage)
                {
                    path = String.Format("{0}\\{1}\\", "C:\\Files", fileClassification);

                    //For the meantime only
                    doc.Save(String.Concat(path, fileName, ".", fileType));

                    //--Uncomment for PROD
                    //path = String.Format("{0}\\{1}\\", filePath, fileClassification);
                    //using (new Impersonator("mtocana", "WORKGROUP", "Mto12042019"))
                    //{
                    //    doc.Save(String.Concat(path, fileName, ".", fileType));
                    //}
                }
                else
                {
                    doc.Save(String.Concat(path, fileName, ".", fileType));
                }

                doc.Close();
            }
            catch (Exception ex)
            {
                doc = converter.ConvertHtmlString(html);
                doc.Save(String.Concat(path, fileName, ".", fileType));

                LogUtility.WriteLog(LogUtility.Types.Exception, "SetPDFAsEmailAttachment3", ex.Message);
            }

            emailAttachment = new EmailAttachmentViewModel()
            {
                FilePath = path,
                FileName = fileName,
                FileType = fileType
            };
        }
        private async Task<string> SetPurchaseAgreementsForm(TempLotBooking tempLotBooking, String paNo, String paymentTerm, ProspectInfo prospectInfo)
        {
            Customer customer = tempLotBooking.Customer;
            List<TransactionType> transactionTypes = await APIHandler.GetPMSList<TransactionType>("api/Reference/GetTransactionTypes");
            Guid mapId = transactionTypes.Any() ? transactionTypes.FirstOrDefault(t => t.Code.ToLower() == "map").Id : Guid.Empty;
            Guid cshId = transactionTypes.Any() ? transactionTypes.FirstOrDefault(t => t.Code.ToLower() == "csh").Id : Guid.Empty;
            Guid fdpId = transactionTypes.Any() ? transactionTypes.FirstOrDefault(t => t.Code.ToLower() == "fdp").Id : Guid.Empty;
            Guid sdpId = transactionTypes.Any() ? transactionTypes.FirstOrDefault(t => t.Code.ToLower() == "sdp").Id : Guid.Empty;

            List<BookingPaymentTermDetail> paymentTermDetails = tempLotBooking.BookingPaymentTermDetails.Any() && tempLotBooking.BookingPaymentTermDetails.IsSomething() ? tempLotBooking.BookingPaymentTermDetails.ToList() : new List<BookingPaymentTermDetail>();

            BookingPaymentTermDetail mapPTD = paymentTermDetails.FirstOrDefault(t => t.TransactionTypeId == mapId);
            BookingPaymentTermDetail cshPTD = paymentTermDetails.FirstOrDefault(t => t.TransactionTypeId == cshId);
            BookingPaymentTermDetail fdpPTD = paymentTermDetails.FirstOrDefault(t => t.TransactionTypeId == fdpId);

            PurchaseAgreementsFormViewModel model = new PurchaseAgreementsFormViewModel()
            {
                PANo = paNo,
                ContractDate = tempLotBooking.CreatedDate.ToString("MMMM dd, yyyy"),
                Customer = String.Format("{0}, {1} {2}", customer.LastName, customer.FirstName, customer.MiddleName),
                Location = tempLotBooking.ProjectCode,
                Area = prospectInfo.Area,
                TypeClass = prospectInfo.TypeClass,
                SectorBlock = prospectInfo.SectorBlock,
                LotNo = prospectInfo.LotNo,
                LotListPrice = tempLotBooking.LotListPrice,
                Vat = tempLotBooking.VATOne,
                MCF = tempLotBooking.MCFReserved,
                Total = tempLotBooking.TotalPriceAmount,
                Balance = mapPTD.IsSomething() ? mapPTD.Amount.ToString("#,##.00") : "0.00",
                PaymentTerm = paymentTerm,
                Map = mapPTD.IsSomething() ? tempLotBooking.BookingInvoices.FirstOrDefault(t => t.PaymentTermDetailId == mapPTD.PaymentTermId).Amount.ToString("#,##.00") : "0.00",
                Interest = String.Concat(paymentTermDetails.Sum(t => t.InterestRate).ToString("N0"), "%"),
                Day = DateTime.Now.Day.DisplayWithSuffix(),
                MonthYear = String.Concat(DateTime.Now.AddMonths(1).ToString("MMMM"), " ", DateTime.Now.Year),
                PenaltyInterest = String.Concat(WebAuthObject.PMSPenaltyInterest.ToString("N0"), "%"),
                AgentName = prospectInfo.AgentName
            };

            // Set Park Officer Name
            String parkOfficerSite = String.Format("PARK_OFFICER_{0}", tempLotBooking.ProjectCode);
            Reference ParkOfficer = _referenceRepository.GetByReferenceCode(parkOfficerSite);
            int mapCount = 0;
            int fdpCount = 0;

            var parkOfficerName = "";

            if (ParkOfficer.IsSomething())
            {
                parkOfficerName = ParkOfficer.Name;
            }

            foreach (var item in paymentTermDetails)
            {
                if (item.TransactionTypeId == fdpId || item.TransactionTypeId == sdpId || item.TransactionTypeId == cshId)
                {
                    fdpCount = item.NoOfInstallment;
                }
                if (item.TransactionTypeId == mapId || item.TransactionTypeId == cshId)
                {
                    mapCount = item.NoOfInstallment;
                }
            }

            Decimal downPayment = fdpPTD.IsSomething() ? fdpPTD.Amount : 0;
            //String downPaymentVal = paymentTermDetails.Count == 1 ? "SPOT CASH" : downPayment.ToString("#,##.00");
            PaymentTransaction paymentTrans = _paymentTransactionRepository.GetByTempLotBookingId(tempLotBooking.Id);
            String downPaymentVal = paymentTrans.Amount.ToString("#,##.00");
            downPaymentVal = paymentTrans.Amount.ToString("#,##.00");
            decimal requestBalance = (tempLotBooking.TotalPriceAmount - tempLotBooking.DiscountOne - tempLotBooking.InventoryDiscount) - Convert.ToDecimal(paymentTrans.Amount);
            model.Balance = requestBalance.ToString("#,##.00");
            String paymentPlanIdKey = tempLotBooking.PaymentPlanId + "_" + tempLotBooking.PaymentPlanKey;
            decimal llpVatPrice = model.LotListPrice + model.Vat;
            decimal purchasePrice = Decimal.Round(llpVatPrice);

            String logoURL = String.Concat(System.AppDomain.CurrentDomain.BaseDirectory, "/Content/Images/logo.png");
            String minilogoURL = String.Concat(System.AppDomain.CurrentDomain.BaseDirectory, "/Content/Images/mini-logo-transparent.png");
            String contentURL = String.Concat(System.AppDomain.CurrentDomain.BaseDirectory, "/Content/Images/logo-white.png");
            if (Server.IsSomething())
            {
                contentURL = Server.MapPath("~/Content/Images/logo-white.png");
            }

            String bodyPadding = "";
            String backgroundLogoPosition = "";
            if (tempLotBooking.ProjectCode == "BAC")
            {
                bodyPadding = "0rem";
                backgroundLogoPosition = "83px";
            }
            else
            {
                bodyPadding = "5rem";
                backgroundLogoPosition = "180px";
            }


            //New Format of PAIR
            StringBuilder htmlString = new StringBuilder(" <html>");
            htmlString.Append($"<body style='padding:{bodyPadding}; width: 1366px; font-size: 22px; font-family: Arial, sans-serif'>");

            //Background Image
            htmlString.Append($"<img src='{ minilogoURL }' width='1200' style='position: absolute;top: 495px;left:{backgroundLogoPosition};opacity: 0.3;z-index: -1;'>");

            //Logo Image
            htmlString.Append($"<div style='float: left; width: 100%; margin-bottom:30px;'><div style='float: left; width: 30%'><span>&nbsp</span></div><div style='float: left; width: 40%'><center><img src='{logoURL}' width='300'></center></div><div style='float: left; width: 30%;'></div></div>");

            //Header
            htmlString.Append($"<div style='float: left; width: 100%; margin-bottom:30px; font-size: 20px;'><div style='float: left; width: 35%; padding-top: 45px;'><h2 style='margin: 0;'>PURCHASE AGREEMENT</h2><h2 style='margin: 0;'>OF INTERMENT RIGHTS</h2></div><div style='float: left; width: 30%'><span>&nbsp</span></div><div style='float: left; width: 35%;'><div style='float: left; width: 100%'><div style='float: left; width: 30%'><label>REFERENCES:</label></div><div style='float: left; width: 70%'><label>{paNo}</label><hr style='border-top: 1px solid black;width: 100%; margin: 0;'></div></div><div style='float: left; width: 100%'><div style='float: left; width: 30%'><label>OR NO.</label></div><div style='float: left; width: 70%'><label>&nbsp</label><hr style='border-top: 1px solid black;width: 100%; margin: 0;'></div></div><div style='float: left; width: 100%'><div style='float: left; width: 30%'><label>DATE</label></div><div style='float: left; width: 70%'><label>{model.ContractDate}</label><hr style='border-top: 1px solid black;width: 100%; margin: 0;'></div></div><div style='float: left; width: 100%'><div style='float: left; width: 30%'><label>S.C.</label></div><div style='float: left; width: 70%'><label>{model.AgentName}</label><hr style='border-top: 1px solid black;width: 100%; margin: 0;'></div></div><div style='float: left; width: 100%'><div style='float: left; width: 30%'><label>A.M.</label></div><div style='float: left; width: 70%'><label>&nbsp</label><hr style='border-top: 1px solid black;width: 100%; margin: 0;'></div></div></div></div>");

            //PAIR Introduction
            htmlString.Append($"<div style='float: left; width: 100%; margin-bottom: 20px; word-spacing: 8px;'><div style='float: left; width: 100%'><div style='float: left;'><label>THIS PURCHASE AGREEMENT OF INTERMENT RIGHTS (PAIR) made on</label> </div><div style='float: left;'><label style='margin-left: 10px;'>{model.ContractDate}</label><hr style='width: 455px; border-top: 1px solid black; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float: left;'><label>between</label> </div><div style='float: left;'><label><strong>FOREST LAKE DEVELOPMENT, INC.</strong> as </label> </div><div style='float: left; margin-left: 10px;'><label>VENDOR and</label> </div><div style='float: left;'><label style='margin-left: 10px;'>{model.Customer}</label><hr style='width: 551px; border-top: 1px solid black; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float: left;'><label>as PURCHASER.</label> </div></div></div>");

            //Spanner
            htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 30px;'></div>");

            //#1 Policy
            htmlString.Append($"<div style='float: left; width: 100%; margin-bottom: 20px; word-spacing: 8px;'><div style='margin-bottom: 40px;'><center><label style='letter-spacing: 10px;'>WITNESSETH:</label> <label>that:</label></center></div><div style='float: left; width: 3%; font-size: 20px;'><label>1.</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left; width: 100%;'><label>PURCHASER agrees to purchase and VENDOR agrees to sell, for interment purposes only, the interment rights over the following</label></div><div style='float: left;'><label>described property located at</label></div><div style='float: left;'><label style='margin-left: 10px;'>{model.Location}</label><hr style='width: 600px; border-top: 1px solid black; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float: left;'><label>(the 'Park'):</label> </div></div></div>");
            //Lot Description
            htmlString.Append($"<div style='float: left; width: 100%;' align='center'><div style='float: left; width:10%'><span>&nbsp</span></div><div style='float: left; width: 80%; margin: 50 0 10 0; font-size: 20px;'><div style='float:left; width: 25%;' align='center'><label>{model.TypeClass}</label><hr style='border-top: 1px solid black; margin:0; width: 90%;'><center><strong>(TYPE/CLASS)</strong></center></div><div style='float:left; width: 25%;' align='center'><label>{model.Area}</label><hr style='border-top: 1px solid black; margin:0; width: 90%;'><center><strong>(AREA)</strong></center></div><div style='float:left; width: 25%;' align='center'><label>{model.SectorBlock}</label><hr style='border-top: 1px solid black; margin:0; width: 90%;'><center><strong>(SECTOR/BLOCK)</strong></center></div><div style='float:left; width: 25%;' align='center'><label>{model.LotNo}</label><hr style='border-top: 1px solid black; margin:0; width: 90%;'><center><strong>(LOT NUMBER/S)</strong></center></div></div><div style='float: left; width:10%'><span>&nbsp</span></div></div>");
            htmlString.Append("<div style='float: left; width: 100%;'><div style='float: left; width:10%'><span>&nbsp</span></div><div style='float: left; width: 90%; margin: 10 0 20 0; font-size: 20px;'><label>subject to any lot adjustment as may be required by law, or changes in the general plan of the Park deemed necessary by VENDOR, with notice to PURCHASER. The consideration for the above shall be as follows:</label></div></div>");
            htmlString.Append($"<div style='float: left; width: 100%;' align='center'><div style='float: left; width:10%'><span>&nbsp</span></div><div style='float: left; width: 80%; margin: 20 0 50 0; font-size: 20px;'><div style='float:left; width: 25%;' align='center'><center><strong>LLP: &nbsp &nbsp ₱{model.LotListPrice.ToString("#,##.00")}</strong></center></div><div style='float:left; width: 25%;' align='center'><center><strong>VAT: &nbsp &nbsp ₱{model.Vat.ToString("#,##.00")}</strong></center></div><div style='float:left; width: 25%;' align='center'><center><strong>MCF: &nbsp &nbsp ₱{model.MCF.ToString("#,##.00")}</strong></center></div><div style='float:left; width: 25%;' align='center'><center><strong>NCP: &nbsp &nbsp ₱{model.Total.ToString("#,##.00")}</strong></center></div></div><div style='float: left; width:10%'><span>&nbsp</span></div></div>");

            //#2
            htmlString.Append($"<div style='float: left; width: 100%; word-spacing: 8px;'><div style='float: left; width: 3%; font-size: 20px;'><label>2.</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left;'><label>PURCHASER agrees to pay VENDOR in Philippine currency</label></div><div style='float: left;'><label style='margin-left: 10px;'>₱{purchasePrice.ToString("#,##.00")}</label><hr style='width: 200px; border-top: 1px solid black; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float: left;'><label>as purchase price, VAT inclusive, for the aforesaid</label></div></div></div><div style='float: left; width: 100%; word-spacing: 8px;'><div style='float: left; width: 3%; font-size: 20px;'><label>&nbsp</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left;'><label>interment rights and</label></div><div style='float: left;'><label style='margin-left: 10px;'>₱{model.MCF.ToString("#,##.00")}</label><hr style='width: 200px; border-top: 1px solid black; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float: left;'><label>as his contribution to the Memorial Care Fund, to be paid by PURCHASER in the manner</label></div></div></div><div style='float: left; width: 100%; margin-bottom: 20px; word-spacing: 8px;'><div style='float: left; width: 3%; font-size: 20px;'><label>&nbsp</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left;'><label>herein provided as follows, to wit:</label></div></div></div>");
            //#2.A
            htmlString.Append($"<div style='float: left; width: 100%;'><div style='float: left; width:10%'><span>&nbsp</span></div><div style='float: left; width: 90%; margin: 10 0 0 0; font-size: 20px;'><div style='float:left; width:5%'><label>a)</label></div><div style='float:left; width:95%'><label>Payment Term:</label></div></div></div><div style='float: left; width: 100%;'><div style='float: left; width:10%'><span>&nbsp</span></div><div style='float: left; width: 90%; margin: 30 0 0 0; font-size: 20px;'><div style='float:left; width:5%'><label>&nbsp</label></div><div style='float:left; width:95%'><strong>{model.PaymentTerm}</strong></div></div></div><div style='float: left; width: 100%;'><div style='float: left; width:10%'><span>&nbsp</span></div><div style='float: left; width: 90%; margin: 30 0 0 0; font-size: 20px;'><div style='float:left; width:5%'><label>&nbsp</label></div><div style='float:left; width:95%'><strong>Down payment: ₱{downPaymentVal}</strong></div></div></div><div style='float: left; width: 100%;'><div style='float: left; width:10%'><span>&nbsp</span></div><div style='float: left; width: 90%; margin: 30 0 0 0; font-size: 20px;'><div style='float:left; width:5%'><label>&nbsp</label></div><div style='float:left; width:95%'><strong>Balance After DP: ₱{model.Balance}</strong></div></div></div><div style='float: left; width: 100%;'><div style='float: left; width:10%'><span>&nbsp</span></div><div style='float: left; width: 90%; margin: 30 0 0 0; font-size: 20px;'><div style='float:left; width:5%'><label>&nbsp</label></div><div style='float:left; width:95%'><strong>Mo. Ammortization: ₱{model.Map}</strong></div></div></div>");
            //Spanner
            htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 50px;'></div>");
            //#2.B
            htmlString.Append($"<div style='float: left; width: 100%;'><div style='float: left; width:10%'><span>&nbsp</span></div><div style='float: left; width: 90%; margin: 10 0 0 0; font-size: 20px;'><div style='float:left; width:5%'><label>b)</label></div><div style='float:left; width:95%'><div style='float:left;'><label>The down payment of</label></div><div style='float:left;'><label style='margin-left: 10px;'>₱{downPaymentVal}</label><hr style='width: 150px; border-top: 1px solid black; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float:left;'><label>is payable over</label></div><div style='float:left;'><label style='margin-left: 10px;'>{fdpCount}</label><hr style='width: 130px; border-top: 1px solid black; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float:left;'><label>monthly installment/s and the contract price balance of</label></div></div></div></div><div style='float: left; width: 100%;'><div style='float: left; width:10%'><span>&nbsp</span></div><div style='float: left; width: 90%; margin: 0 0 0 0; font-size: 20px;'><div style='float:left; width:5%'><label>&nbsp</label></div><div style='float:left; width:95%'><div style='float:left;'><label style='margin-left: 10px;'>₱{model.Balance}</label><hr style='width: 180px; border-top: 1px solid black; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float:left;'><label>inclusive of MCF Contribution subject to the interest of</label></div><div style='float:left;'><label style='margin-left: 10px;'>{model.Interest}</label><hr style='width: 50px; border-top: 1px solid black; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float:left;'><label>per annum applied on a diminishing balance</label></div></div></div></div><div style='float: left; width: 100%;'><div style='float: left; width:10%'><span>&nbsp</span></div><div style='float: left; width: 90%; margin: 0 0 0 0; font-size: 20px;'><div style='float:left; width:5%'><label>&nbsp</label></div><div style='float:left; width:95%'><div style='float:left;'><label>shall be paid in</label></div><div style='float:left;'><label style='margin-left: 10px;'>{mapCount}</label><hr style='width: 370px; border-top: 1px solid black; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float:left;'><label>monthly amortizations until fully paid. Late payments shall bear penalty</label></div></div></div></div><div style='float: left; width: 100%;'><div style='float: left; width:10%'><span>&nbsp</span></div><div style='float: left; width: 90%; margin: 0 0 20 0; font-size: 20px;'><div style='float:left; width:5%'><label>&nbsp</label></div><div style='float:left; width:95%'><div style='float:left;'><label>interest of</label></div><div style='float:left;'><label style='margin-left: 10px;'>{model.PenaltyInterest}</label><hr style='width: 50px; border-top: 1px solid black; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float:left;'><label>compounded monthly.</label></div></div></div></div>");
            //#2.C
            htmlString.Append("<div style='float: left; width: 100%;'><div style='float: left; width:10%'><span>&nbsp</span></div><div style='float: left; width: 90%; margin: 0 0 20 0; font-size: 20px;'><div style='float:left; width:5%'><label>c)</label></div><div style='float:left; width:95%'><div style='float:left;'><label>All payments shall be made at VENDOR’s office or to VENDOR’s authorized representative without any need of demand andshall be applied consecutively as follows: first, to the penalty and interest (if any); second, to the amortization interest; third, tothe interment right list price and the corresponding value-added tax (VAT) due thereon; and finally, to the Maintenance CareFund (MCF) contribution.</label></div></div></div></div>");

            //#3
            htmlString.Append("<div style='float: left; width: 100%; word-spacing: 8px;'><div style='float: left; width: 3%; font-size: 20px;'><label>3.</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left;'><label>Time is of the essence of this Agreement. Thus, if PURCHASER fails to pay his amortization of the Total Contract Price for three (3)consecutive months, this Agreement shall be deemed cancelled and terminated with PURCHASER fully aware that VENDOR’s notice of cancellation or termination shall no longer be necessary. In such an event, all payments made by PURCHASER shall be deemed forfeited in favor of VENDOR, the same being considered as liquidated damages. Any receipt of payments by VENDOR after the automatic cancellation/termination of this Agreement shall be considered refundable deposits. Receipt of payments by VENDOR, aftersuch cancellation/termination, shall not constitute as a rescission of such cancellation/termination of this Agreement.</label></div></div></div>");

            //#4
            htmlString.Append("<div style='float: left; width: 100%; word-spacing: 8px;'><div style='float: left; width: 3%; font-size: 20px;'><label>4.</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left;'><label>No instalment payment made by PURCHASER shall be forfeited in favor of VENDOR when PURCHASER, after due notice to VENDOR in writing and clearance from the Housing and Land Regulatory Board, desists from further payment due to the failure of VENDOR to develop the Park according to the approved plans and within the time limit for complying with the same. PURCHASER may, at his option, ask for reimbursement of the total amount paid including amortization interest but excluding delinquency interest,with the interest on such reimbursement computed at the legal rate.</label></div></div></div>");

            //#5
            htmlString.Append("<div style='float: left; width: 100%; word-spacing: 8px;'><div style='float: left; width: 3%; font-size: 20px;'><label>5.</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left;'><label>PURCHASER hereby agrees that the interment space can be used only upon full payment of the Total Contract Price provided that thesaid interment space shall be used exclusively for interment of human remains; provided further that an operational permit has beenissued for the said interment space.</label></div></div></div>");

            //#6
            htmlString.Append("<div style='float: left; width: 100%; word-spacing: 8px;'><div style='float: left; width: 3%; font-size: 20px;'><label>6.</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left;'><label>VENDOR shall issue to PURCHASER a Certificate of Interment Rights (substantially in the form hereto attached as Annex ___) overthe aforesaid interment space upon his full payment of the Total Contract Price. </label></div></div></div>");

            //#7
            htmlString.Append("<div style='float: left; width: 100%; word-spacing: 8px;'><div style='float: left; width: 3%; font-size: 20px;'><label>7.</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left;'><label>Subject to the written approval of VENDOR, PURCHASER may sell, transfer, or assign the purchased interment rights in favor of any person anytime subject to this Agreement and the Rules and Regulations of VENDOR (the “Rules”). In any of such events, additional fees or expenses that may be incurred because of said sale, transfer or assignment shall be for the account of PURCHASER.</label></div></div></div>");

            //#8
            htmlString.Append("<div style='float: left; width: 100%; word-spacing: 8px;'><div style='float: left; width: 3%; font-size: 20px;'><label>8.</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left;'><label>PARTIES agree that the Park is operated as a memorial park cemetery provided with systematic supervision and maintenance and as such a Memorial Care Fund has been established in conformity with prudent cemetery management. The MCF Contribution ofPURCHASER, together with all MCF Contributions of other purchasers of interment rights in the Park, shall be set aside and shall constitute the Maintenance Care Fund (collectively, the “MCF Fund”). PARTIES agree that the MCF Fund shall be used by VENDOR,in the manner it may deem fit and proper, exclusively for the upkeep and maintenance of the Park (“Maintenance Care”). “Maintenance Care” shall mean all general work necessary to keep the Park in a presentable condition and achieve park-like atmosphere, which shallonly include maintenance of landscaping, taking care of the trees and shrubs planted in open spaces of the Park; and maintenance of all Park infrastructure, including roads, curbs, gutters, drainage, entrance ways and the like. For purposes of the proper Maintenance Careof the Park, VENDOR may engage and/or enter into agreements with pertinent service providers such as janitorial agencies, landscaping companies, and construction companies, including its affiliates and subsidiaries. PARTIES further agree that the obligation of VENDORfor the upkeep and maintenance of the Park is only up to the MCF Contribution and/or MCF Fund amount including any appreciation thereof.</label></div></div></div>");

            //#9
            htmlString.Append("<div style='float: left; width: 100%; word-spacing: 8px;'><div style='float: left; width: 3%; font-size: 20px;'><label>9.</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left;'><label>VENDOR is hereby authorized by PURCHASER to manage and invest the MCF Fund in any manner it may deem fit and proper inorder to achieve the continuity, value and capital appreciation of the MCF Fund, including, but not limited to, the appointment of a corporation wholly owned by the VENDOR to manage and administer the MCF Fund.</label></div></div></div>");

            //#10
            htmlString.Append("<div style='float: left; width: 100%; word-spacing: 8px;'><div style='float: left; width: 3%; font-size: 20px;'><label>10.</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left;'><label>The interment space identified herein shall be maintained by PURCHASER upon interment of the remains of any person therein.Interment spaces shall be identified only by flat markers made of either marble, bronze or stone conforming with the Rules. With VENDOR’s written approval and PURCHASER'S payment of applicable construction bond and fees, PURCHASER may erect on said space a memorial structure in the form of monument, statue, niche, or mausoleum subject to the Rules. For the avoidance of doubt,PURCHASER agrees to abide by the design guidelines promulgated by VENDOR on construction of memorial structure.</label></div></div></div>");

            //#11
            htmlString.Append("<div style='float: left; width: 100%; word-spacing: 8px;'><div style='float: left; width: 3%; font-size: 20px;'><label>11.</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left;'><label>The payments made as a result of this Agreement do not cover or include the expenses and costs relative to or connected with (a) thecasket or burial services; (b) opening, closing or recording of burial space/lot; (c) vault and casket services; (d) temporary or permanent markers, memorial structure, etc; and (e) the taxes, fees, licenses, etc. due to the government on any of the foregoing services.</label></div></div></div>");

            //#12
            htmlString.Append("<div style='float: left; width: 100%; word-spacing: 8px;'><div style='float: left; width: 3%; font-size: 20px;'><label>12.</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left;'><label>In the same manner, real estate tax or special assessment, if any, applicable to the above-described interment space and so imposed bythe city/municipal government shall be for the sole account of PURCHASER. PURCHASER agrees to pay VENDOR an amount equalto the amount of real estate tax or special government assessment allocable to the aforesaid interment space. If PURCHASER fails topay said real estate tax or special assessment, VENDOR may make such payments with the right to demand reimbursement from the former with interest at the prevailing legal rate. Failure of PURCHASER to reimburse VENDOR, despite written demand, shall constitute an event of default which shall entitle VENDOR to repossess the interment space and forfeit all payments made by the PURCHASER.</label></div></div></div>");

            if (tempLotBooking.ProjectCode == "BAC")
            {
                //Spanner
                htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 100px;'></div>");
            }

            //#13
            htmlString.Append("<div style='float: left; width: 100%; word-spacing: 8px;'><div style='float: left; width: 3%; font-size: 20px;'><label>13.</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left;'><label>PURCHASER affirms that prior to the signing of this Agreement, PURCHASER has inspected and verified the status of the Park, and PURCHASER has carefully read and understood the terms and conditions stipulated therein or that the said terms and conditions have been fully explained to him in the dialect known to him. This Agreement and the Rules, together with lawn and mausoleum interment rights purchase guidelines, policy on interment and such other rules and regulations that maybe promulgated by VENDOR, and amended from time to time, shall constitute the entire agreement between the parties and any prior understanding or representation ofany kind preceding the date of this Agreement shall not be binding upon either party except to the extent incorporated in this Agreement.THIS AGREEMENT IS NOT VALID UNTIL ACCEPTED BY THE VENDOR.</label></div></div></div>");

            //#14
            htmlString.Append("<div style='float: left; width: 100%; word-spacing: 8px;'><div style='float: left; width: 3%; font-size: 20px;'><label>14.</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left;'><label>Failure on the part of VENDOR to exercise any of its rights and obligations herein provided shall not constitute as a waiver of the same.</label></div></div></div>");

            //#15
            htmlString.Append("<div style='float: left; width: 100%; word-spacing: 8px;'><div style='float: left; width: 3%; font-size: 20px;'><label>15.</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left;'><label>Capitalized terms used and not otherwise defined herein shall have the meaning given thereto in the Rules. The terms and conditions hereof shall extend to and be binding upon the heirs, executors, administrators, successors and assigns of the respective parties hereto.As used herein, the singular includes the plural, and the masculine includes the feminine. The obligation and liabilities ofPURCHASER/S hereunder are joint and several.</label></div></div></div>");

            //#16
            htmlString.Append("<div style='float: left; width: 100%; word-spacing: 8px;'><div style='float: left; width: 3%; font-size: 20px;'><label>16.</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left;'><label>PURCHASER agrees to notify VENDOR promptly in writing of change in PURCHASER’s mailing/ billing address. It is hereby agreed that the mere sending of VENDOR’s letters, notices, reminders, statements, communications, demands, summons, notices ororder of courts, or papers of whatever kind or nature to PURCHASER at the address indicated on this Agreement or any address subsequently submitted in writing by PURCHASER to VENDOR either by personal service, by registered mail, by private courier or messenger, shall constitute proper, valid and effective service/notice for all legal intents and purposes. The fact that PURCHASER didnot actually receive such letter, notice, orders, summons, or communications or the same has been returned unclaimed or that no personis found at said address or the address is fictitious or cannot be located, or PURCHASER moved to another address without notifyingthe VENDOR, shall not excuse or relieve PURCHASER from the effect of such letter, notice, order, summons, or communications.</label></div></div></div>");

            //Spanner
            htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 30px;'></div>");

            //Billing Address and Payment Thru
            htmlString.Append("<div style='float: left; width: 100%; word-spacing: 8px;'><div style='float: left; width: 3%; font-size: 20px;'><label>&nbsp</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left; width:100%'><div style='float: left; width: 25%;'><strong>BILL ME AT:</strong></div><div style='float: left; width: 25%;'><div style='float: left; border:1px solid black; width: 30px; height: 25px;'></div><div style='float: left; margin-left: 10px; margin-right: 100px;'><label>HOME</label></div></div><div style='float: left; width: 25%;'><div style='float: left; border:1px solid black; width: 30px; height: 25px;'></div><div style='float: left; margin-left: 10px;'><label>OFFICE</label></div></div><div style='float: left; width: 25%;'><div style='float: left; border:1px solid black; width: 30px; height: 25px;'></div><div style='float: left; margin-left: 10px;'><label>COLLECTOR</label></div></div></div></div></div>");
            htmlString.Append("<div style='float: left; width: 100%; word-spacing: 8px; margin-top: 10px;'><div style='float: left; width: 3%; font-size: 20px;'><label>&nbsp</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left; width:100%'><div style='float: left; width: 25%;'><strong>PAY THRU:</strong></div><div style='float: left; width: 25%;'><div style='float: left; border:1px solid black; width: 30px; height: 25px;'></div><div style='float: left; margin-left: 10px; margin-right: 100px;'><label>COLLECTOR</label></div></div><div style='float: left; width: 25%;'><div style='float: left; border:1px solid black; width: 30px; height: 25px;'></div><div style='float: left; margin-left: 10px;'><label>OFFICE</label></div></div><div style='float: left; width: 25%;'><div style='float: left; border:1px solid black; width: 30px; height: 25px;'></div><div style='float: left; margin-left: 10px;'><label>ONLINE</label></div></div></div></div></div>");

            //Spanner
            htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 30px;'></div>");

            //Home and Office address
            htmlString.Append("<div style='float: left; width: 100%; word-spacing: 8px;'><div style='float: left; width: 3%; font-size: 20px;'><label>&nbsp</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left; width: 100%; word-spacing: 8px;' ><div style='float: left; width: 12%;'><label>Home Address:</label></div><div style='float: left; width: 85%;'><label>&nbsp</label><hr style='border-top: 1px solid black; margin:0;'></div></div></div></div>");
            htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 10px;'></div>");
            htmlString.Append("<div style='float: left; width: 100%; word-spacing: 8px;'><div style='float: left; width: 3%; font-size: 20px;'><label>&nbsp</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left; width: 100%; word-spacing: 8px;' ><div style='float: left; width: 12%;'><label>Office Address:</label></div><div style='float: left; width: 85%;'><label>&nbsp</label><hr style='border-top: 1px solid black; margin:0;'></div></div></div></div>");

            //Spanner
            htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 20px;'></div>");

            //#17
            htmlString.Append("<div style='float: left; width: 100%; word-spacing: 8px;'><div style='float: left; width: 3%; font-size: 20px;'><label>17.</label></div><div style='float: left; width: 97%; font-size: 20px;'><div style='float: left;'><label>In case of breach of any terms of the Agreement, dispute and/ or litigation arising from this agreement, the venue of actions shall befiled in the proper courts of Parañaque City, to the exclusion of all other courts.</label></div></div></div>");

            //Spanner
            htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 100px;'></div>");

            //Signatory
            htmlString.Append($"<div style='float: left; width: 100%; word-spacing: 8px;'><div style='float: left; width: 100%; font-size: 20px;'><div style='float: left; width: 40%;'><div style='float:left; margin-bottom: 30px; width: 100%;'><label style='margin-left:10px'>SIGNED BY:</label></div><div style='float:left; margin-bottom: 100px; width: 100%;'><label style='margin-left:10px'>&nbsp</label><hr style='border-top: 1px solid black; margin:0;'><strong style='margin-left:10px'>PURCHASER/AUTHORIZED REPRESENTATIVE</strong></div></div><div style='float: left; width: 20%;'><label>&nbsp</label></div><div style='float: left; width: 40%;'><div style='float:left; margin-bottom: 30px; width: 100%;'><label style='margin-left:10px'>ACCEPTED BY:</label></div><div style='float:left; margin-bottom: 100px; width: 100%'><label style='text-transform: uppercase; margin-left:10px'>{parkOfficerName}</label><hr style='border-top: 1px solid black; margin:0;'><strong style='margin-left:10px'>PARK MANAGER</strong></div></div></div></div>");

            htmlString.Append("</body>");
            htmlString.Append("</hrml>");


            //StringBuilder htmlString = new StringBuilder(" <html>");
            //htmlString.Append("<body style='padding: 5rem; width: 1366px; font-size: 23px; font-family: Calibri;'>");
            //htmlString.Append($"<div style='float: left; width: 100%; margin-bottom:30px;'><div style='float: left; width: 30%'><span>&nbsp</span></div><div style='float: left; width: 40%'><center><img src='{ logoURL }' width='200'/><h2 style='margin:0'>PURCHASE AGREEMENT</h1></center></div><div style='float: left; width: 30%;'><div style='float: left; width: 100%'><div style='float: left; width: 30%'><label>NO</label></div><div style='float: left; width: 70%'><label style='margin-left:10px;'>{model.PANo}</label><hr style='border-top: 1px solid black;width: 100%; margin: 0;'></div></div><div style='float: left; width: 100%'><div style='float: left; width: 30%'><label>REFERENCES:</label></div><div style='float: left; width: 70%'><label>&nbsp</label></div></div><div style='float: left; width: 100%'><div style='float: left; width: 30%'><label>OR NO.</label></div><div style='float: left; width: 70%'><label>&nbsp</label><hr style='border-top: 1px solid black;width: 100%; margin: 0;'></div></div><div style='float: left; width: 100%'><div style='float: left; width: 30%'><label>DATE</label></div><div style='float: left; width: 70%'><label style='margin-left:10px;'>{model.ContractDate}</label><hr style='border-top: 1px solid black;width: 100%; margin: 0;'></div></div><div style='float: left; width: 100%'><div style='float: left; width: 30%'><label>S.C.</label></div><div style='float: left; width: 70%'><label style='margin-left:10px;'>{model.AgentName}</label><hr style='border-top: 1px solid black;width: 100%; margin: 0;'></div></div><div style='float: left; width: 100%'><div style='float: left; width: 30%'><label>AGENCY</label></div><div style='float: left; width: 70%'><label>&nbsp</label><hr style='border-top: 1px solid black;width: 100%; margin: 0;'></div></div></div></div>");
            //htmlString.Append($"<div style='float: left; width: 100%; margin-bottom: 20px; word-spacing: 10px;'><div style='float: left; width: 100%'><div style='float: left;'><label>THIS AGREEMENT made on</label> </div><div style='float: left;'><label style='margin-left: 10px;'>{model.ContractDate}</label><hr style='width: 479px; border-top: 1px solid black; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float: left;'><label>between <strong>FOREST LAKE DEVELOPMENT, INC.</strong> as </label> </div></div><div style='float: left; width: 100%'><div style='float: left;'><label>SELLER and</label> </div><div style='float: left;'><label style='margin-left:10px'>{model.Customer}</label><hr style='width: 870px; border-top: 1px solid black; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float: left;'><label>as PURCHASER.</label> </div></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 30px;'></div>");
            //htmlString.Append($"<div style='float: left; width: 100%; margin-bottom: 20px; word-spacing: 14.7px;'><div style='letter-spacing: 10px; margin-bottom: 10px;'><center><label>WITNESSETH:</label></center></div><div style='float: left; width: 3%;'><label>1.</label></div><div style='float: left; width: 97%;'><div style='float: left; width: 100%;'><label>That PURCHASER agrees to purchase and SELLER agrees to sell to PURCHASER, for interment purposes only, the</label></div><div style='float: left;'><label>following described property located at</label></div><div style='float: left;'><label style='margin-left:10px;'>{model.Location}</label><hr style='width: 600px; border-top: 1px solid black; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float: left;'><label>(the “Park”):</label> </div></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 30px;'></div>");
            //htmlString.Append($"<div style='float: left; width: 100%;'><center><label style='margin-left:80px; margin-right:80px;'>{model.TypeClass}</label> <label style:'margin-right:40px;'>{model.Area}</label> <label style='margin-left:40px;'>{model.SectorBlock}</label> <label style='margin-left:80px; margin-right:80px;'>{model.LotNo}</label></center></div>");
            //htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 30px;'></div>");
            //htmlString.Append("<div style='float: left; width: 100%;'><label>That the consideration for the above shall be as follows:</label></div>");
            //htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 30px;'></div>");
            //htmlString.Append($"<div style='float: left; width: 100%;'><center><label style='margin-left:80px; margin-right:80px;'>LLP &nbsp {model.LotListPrice.ToString("#,##.00")}</label> <label style:'margin-right:40px;'>VAT &nbsp {model.Vat.ToString("#,##.00")}</label> <label style='margin-left:40px;'>MCF &nbsp {model.MCF.ToString("#,##.00")}</label> <label style='margin-left:80px; margin-right:80px;'>NCP &nbsp {model.Total.ToString("#,##.00")}</label></center></div>");
            //htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 30px;'></div>");
            //htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 20px; word-spacing: 14.7px;'><div style='float: left; width: 3%;'><label>2.</label></div><div style='float: left; width: 97%;'><div style='float: left; width: 100%;'><label>PURCHASER agrees to pay SELLER in Philippine currency the foregoing Contract Price inclusive of the MCF Contribution as follows:</label> </div><div style='float: left;'><label style='margin-right: 10px;'>a.</label><label>Payment term.</label> </div></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 30px;'></div>");
            //htmlString.Append($"<div style='float: left; width: 100%;'><left><h4>{model.PaymentTerm}</h4></left></div>");
            //htmlString.Append($"<div style='float: left; width: 100%;'><left><h4>Down payment: { downPaymentVal } </h4></left></div>");
            //htmlString.Append($"<div style='float: left; width: 100%;'><left><h4>Balance After DP: {model.Balance}</h4></left></div>");
            //htmlString.Append($"<div style='float: left; width: 100%;'><left><h4>Mo. Ammortization: {model.Map}</h4></left></div>");

            //htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 80px;'></div>");
            //htmlString.Append($"<div style='float: left; width: 100%; margin-bottom: 20px;'><div style='float: left; width: 3%;'><label>&nbsp</label></div><div style='float: left; width: 97%;'><div style='float: left; width: 100%'><div style='float: left;'><label style='margin-right: 10px;'>b.</label><label>The balance of</label> </div><div style='float: left;'><label style='margin-left:10px;'>{model.Balance}</label><hr style='border-top: 1px solid black; width: 361px; margin: 0; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float: left;'><label>subject to the interest of</label> </div><div style='float: left;'><label style='margin-left:10px;'>{model.Interest}</label><hr style='border-top: 1px solid black; width: 190px; margin: 0; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float: left;'><label>per annum applied on the diminishing</label> </div></div><div style='float: left; width: 100%'><div style='float: left;'><label style='margin-right: 22px;'>&nbsp</label><label>balance shall be paid in</label> </div><div style='float: left;'><label style='margin-left:10px;'>{model.PaymentTerm}</label><hr style='border-top: 1px solid black; width: 750px; margin: 0; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float: left;'><label>&nbsp</label><hr style='border-top: 1px solid black; width: 100px; margin: 0; margin:0; margin-left: 5px; margin-right: 5px;'></div></div><div style='float: left; width: 100%'><div style='float: left;'><label style='margin-right: 22px;'>&nbsp</label><label>monthly amortizations, the first monthly amortization of which shall be due on the</label> </div><div style='float: left;'><label style='margin-left:10px;'>{model.Day}</label><hr style='border-top: 1px solid black; width: 150px; margin: 0; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float: left;'><label>day of</label> </div><div style='float: left;'><label style='margin-left:10px;'>{model.MonthYear}</label><hr style='border-top: 1px solid black; width: 300px; margin: 0; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float: left;'><label>and every month thereafter until the said</label> </div></div><div style='float: left; width: 100%'><div style='float: left;'><label style='margin-right: 22px;'>&nbsp</label><label>balance shall have been fully paid. Late payments shall bear a penalty interest of</label> </div><div style='float: left;'><label style='margin-left:10px;'>{model.PenaltyInterest}</label><hr style='border-top: 1px solid black; width: 200px; margin: 0; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float: left;'><label>compounded monthly.</label> </div></div></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%;' align='justify'><div style='float: left; width: 3%;'><label>&nbsp</label></div><div style='float: left; width: 97%;'><div style='float: left; width: 100%'><div style='float: left;'><label style='margin-right: 10px;'>c.</label><label>All payments shall be made at the SELLER's office or to SELLER's authorized representative without any need for demand and shall be applied as follows: first, to the penalty and interest (if any); second, to the MCF; third, to the value-added tax (VAT); fourth, to the amortization interest; and finally to the Contract Price.</label> </div></div></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%;' align='justify'><div style='float: left; width: 3%;'><label>3.</label></div><div style='float: left; width: 97%;'><div style='float: left; width: 100%;'><label>Time is of the essence of this Agreement, thus in the event the PURCHASER shall not be able to pay his/her amortization for three (3) consecutive months, then, this Agreement shall be considered automatically cancelled or termintated with PURCHASER fully aware that the SELLER's notice of cancellation or termination shall no longer be necessary. In such an event, all payments made by PURCHASER shall be deemed forfeited in favor of the SELLER the same being considered as liquidated damages. Any receipt payments made by PURCHASER after the automatic cancellation of this Agreement shall be considered refundable deposits, and therefore not waiver of right on the part of the SELLER to cancel or terminate this Agreement.</label></div></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%;' align='justify'><div style='float: left; width: 3%;'><label>4.</label></div><div style='float: left; width: 97%;'><div style='float: left; width: 100%;'><label>No instalment payment made by the Purchaser shall be forfeited in favor of the SELLER when PURCHASER, after due notice to the SELLER in writing and clearance from the Housing and Land Regulatory Board, shall desist from further payment due to due to the failure of the SELLER to develop the Park according to the approved plans and within the time limit for complying with the same. The PURCHASER may, at his/her option, be reimbursed the total amount paid including amortization interest but excluding deliquency interest, with the interest thereon computed at the legal rate.</label></div></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%;' align='justify'><div style='float: left; width: 3%;'><label>5.</label></div><div style='float: left; width: 97%;'><div style='float: left; width: 100%;'><label>The PURCHASER hereby agrees that the interment space can be used only if the total contract price of the lot purchased by PURCHASER is paid in full. However, SELLER may, in its sole discretion, and as an act of accomodation, allow in writing the exercise by PURCHASER of his/her intermentsapce right except if the interment space is part of an Estate or Legacy Lot which are considered as whole units and are indivisible. In the event that this Agreement is cancelled or terminated and human remains had already been interred in the relevant interment space, then PURCHASER hereby agrees and consents that the SELLER shall have the right to transfer the human remains already interred to another space with a value approximating the payments already made on the principal and MCF payments after deducting the necessary expense incurred in said transfer, and thereafter, possesion of the vacated interment space shall revert back to the SELLER.</label></div></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%;' align='justify'><div style='float: left; width: 3%;'><label>6.</label></div><div style='float: left; width: 97%;'><div style='float: left; width: 100%;'><label>Subject to the written approval of the SELLER, PURCHASER may sell transfer or assign the interment space purchased in favor of any person anytime subject to the Rules and Regulations of the SELLER, The PURCHASER may also exchange such interment space with any unsold interment space provided no interment has been made in PURCHASER's interment space.</label></div></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 120px;'></div>");
            //htmlString.Append("<div style='float: left; width: 100%;' align='justify'><div style='float: left; width: 3%;'><label>7.</label></div><div style='float: left; width: 97%;'><div style='float: left; width: 100%;'><label>The PARTIES agree that the MCF Contribution of PURCHASER, together with all MCF Contributions of other purchasers of lots in the Park (Collectively, the “Fund”) shall be used by the SELLER exclusively for the upkeep and maintenance of the Park; maintenance of all Park infrastracture such as roads, curbs, gutters, drainage, entrance ways and the like so that the same shall appear presentable and pleasing to the public. For this purpose, The SELLER:</label></div><div style='float: left; margin-top: 10px;'><label style='margin-right: 10px;'>(a)</label><label>May engage and/or enter into agreements with pertinent service providers such as janitorial agencies, landscaping</label> </div><div style='float: left;'><label style='margin-right: 17px;'>&nbsp</label><label>companies, and construction companies including its affiliates and subsidaries;</label></div><div style='float: left; margin-top: 10px;'><label style='margin-right: 10px;'>(b)</label><label>Is authorized by PURCHASER to invest the Fund in such investments as the SELLER may deem prudent and</label> </div><div style='float: left;'><label style='margin-right: 20px;'>&nbsp</label><label>necessary to protect the value of the Fund and, if possible achieve capital appreciation of the Fund;</label></div><div style='float: left; margin-top: 10px;'><label style='margin-right: 10px;'>(c)</label><label>May appoint any corporation wholly owned by the SELLER, to undertake items(a) and (b) above for and on behalf of the SELLER;</label> </div></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%;' align='justify'><div style='float: left; width: 3%;'><label>8.</label></div><div style='float: left; width: 97%;'><div style='float: left; width: 100%;'><label>SELLER shall issue to PURCHASER a <i>Certificate of Rights</i> over the aforesaid interment space upon his/her full payment of the Contract Price. The Certificate shall be subject to the Rules and Regulations of the Park as attached to his Agreement and such other rules as may be determined by the SELLER (the “Rules”) and to applicable laws, now existing or as may be promulgated in the future.</label></div></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%;' align='justify'><div style='float: left; width: 3%;'><label>9.</label></div><div style='float: left; width: 97%;'><div style='float: left; width: 100%;'><label>Interment spaces shall be identified only by flat markers made by either marble, bronze or stone conforming with the Rules. Subject to the SELLER's written approval, PURCHASER may also erect on said property a memorial structure in the form of monument, statue, niche or mausoleum.</label></div></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%;' align='justify'><div style='float: left; width: 3%;'><label>10.</label></div><div style='float: left; width: 97%;'><div style='float: left; width: 100%;'><label>The payments made as a result of this Agreements do no cover nor include the expenses/costs relative to or connected with (a) the casket or burial services; (b) opening, closing or recording of burial space/lot; (c) vault anf casket services; (d) temporary or permanent markers, memorial structure, etc; and (e) the taxes, fees licences, etc. due to the government on any of the foregoing services.</label></div></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%;' align='justify'><div style='float: left; width: 3%;'><label>11.</label></div><div style='float: left; width: 97%;'><div style='float: left; width: 100%;'><label>In the same manner, real estate tax or special assesment, if any, applicable to the above described interment space and so imposed by the municipal government shall be for the sole account of the PURCHASER.</label></div></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%;' align='justify'><div style='float: left; width: 3%;'><label>12.</label></div><div style='float: left; width: 97%;'><div style='float: left; width: 100%;'><label>SELLER is authorized to issue <i>Certificate of Rights</i> as follows</label></div></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%; margin-left: 40px;' align='justify'><div style='float: left; width: 7%;'><label>NAME</label></div><div style='float: left; width: 90%;'><label>&nbsp</label><hr style='border-top: 1px solid black; margin:0;'></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%;' align='justify'><div style='float: left; width: 3%;'><label>13.</label></div><div style='float: left; width: 97%;'><div style='float: left; width: 100%;'><label>PURCHASER manifests that prior to the signing of this Agreement he/she inspected and verified the status of the Park, and that he/she has carefully read and understood the terms and conditions stipulated therein both in this language and in the dialect known to him. THIS CONTRACT IS NOT VALID UNTIL ACCEPTED BY THE SELLER.</label></div></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%;' align='justify'><div style='float: left; width: 3%;'><label>14.</label></div><div style='float: left; width: 97%;'><div style='float: left; width: 100%;'><label>Capitalized terms used and not otherwise define herein shall have the meaning given thereto in the Rules. The terms and conditions hereof shall extend to and be binding upon the heirs, executors, administrators, successors and assign of the respective parties hereto. As used herein, the singular includes the plural and the masculine includes the feminine. The obligation and liabilities of PURCHASER/S hereunder are joint and several.</label></div></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%;' align='justify'><div style='float: left; width: 3%;'><label>15.</label></div><div style='float: left; width: 97%;'><div style='float: left; width: 100%;'><label>PURCHASER recognizes the significance of continued and uninterrupted contact with the SELLER and accepts the fact that it is his/her duty to notify the SELLER promptly in writing of change in his/her mailing/billing address. It is hereby agreed that the mere sending of SELLER's letter, notices, reminders, statements, communications, demands, summons, notices or orders of the courts, or papers of whatever kind or nature to the Purchaser at the address indicated on this Agreement or any address subsequently submitted in writing by the PURCHASER to SELLER either by personal service, by registered mail, by private courier or messenger, shall constitute proper, valid and effective service/notice for all legal intents and purposes. The fact the PURCHASER did not actually receive such letter, notice, orders, summons, or communications or the same has been returned unclaimed or that no person is found at said address had address is fictitious or cannot be located, or PURCHASER moved to another address without notifting the SELLER shall not excuse or relieve the PURCHASER from effect of such letter, notice, order, summons or communications.</label></div></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 50px;'></div>");
            //htmlString.Append("<div style='float: left; width: 100%; padding-left: 50px; padding-right: 50px;'><div style='float: left; width: 45%;'><div style='float: left; margin-right: 20px;'><strong>BILL ME AT:</strong></div><div style='float: left; border:1px solid black; width: 30px; height: 25px;'></div><div style='float: left; margin-left: 10px; margin-right: 100px;'><label>Home</label></div><div style='float: left; border:1px solid black; width: 30px; height: 25px;'></div><div style='float: left; margin-left: 10px;'><label>Office</label></div></div><div style='float: left; width: 55%;'><div style='float: left; margin-right: 20px;'><strong>PAY THRU:</strong></div><div style='float: left; border:1px solid black; width: 30px; height: 25px;'></div><div style='float: left; margin-left: 10px; margin-right: 100px;'><label>Collector</label></div><div style='float: left; border:1px solid black; width: 30px; height: 25px;'></div><div style='float: left; margin-left: 10px; margin-right: 100px;'><label>Office</label></div><div style='float: left; border:1px solid black; width: 30px; height: 25px;'></div><div style='float: left; margin-left: 10px;'><label>Bank</label></div></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 50px;'></div>");
            //htmlString.Append("<div style='float: left; width: 100%; word-spacing: 10px; margin-left: 40px;' align='justify'><div style='float: left; width: 12%;'><label>Home Address:</label></div><div style='float: left; width: 85%;'><label>&nbsp</label><hr style='border-top: 1px solid black; margin:0;'></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 50px;'></div>");
            //htmlString.Append("<div style='float: left; width: 100%; word-spacing: 10px; margin-left: 40px;' align='justify'><div style='float: left; width: 12%;'><label>Office Address:</label></div><div style='float: left; width: 85%;'><label>&nbsp</label><hr style='border-top: 1px solid black; margin:0;'></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 50px;'></div>");
            //htmlString.Append($"<div style='float: left; width: 100%; word-spacing: 10px; margin-left: 40px;' align='justify'> <div style='float: left; width: 40%;'> <label>SIGNED BY:</label> <hr style='border-top: 1px solid black; margin:0; margin-top: 50px;'> <strong>PURCHASER/AUTHORIZED REPRESENTATIVE</strong> </div> <div style='float: left; width: 20%;'> <label>&nbsp</label> </div> <div style='float: left; width: 40%;'> <label>ACCEPTED BY:</label> <center style='margin-top: 10px'><label style='font-size: 30px;'>{parkOfficerName}</label></center> <hr style='border-top: 1px solid black; margin:0; margin-top: 10px;'> <center><strong>PARK MANAGER</strong></center> </div></div>");


            //htmlString.Append("</body>");

            //htmlString.Append("</html> ");


            return htmlString.ToString();
        }

        private String SetBAFForm(BAFFormViewModel model)
        {
            String contentURL = String.Concat(System.AppDomain.CurrentDomain.BaseDirectory, "/Content/Images/logo-white.png");
            if (Server.IsSomething())
            {
                contentURL = Server.MapPath("~/Content/Images/logo-white.png");
            }

            StringBuilder htmlString = new StringBuilder(" <html>");
            htmlString.Append("<body style='padding: 5rem;background-color:#40602f;  width: 1366px; height:1990px; font-size: 23px; font-family: Calibri;'>");
            htmlString.Append($"<div style='float: left; width: 100%; margin-bottom:10px;'><img src='{ contentURL }' width='300'/></div>");
            htmlString.Append($"<div style='float: left; width: 100%'><div style='float: left; width: 20%;'><img src='' width='150'></div><div style='float: left; width: 60%;'><center><h1 style='margin: 0; margin-left:50%; margin-right:50%; color: white; white-space: nowrap;'>BUYER'S APPLICATION FORM</h1></center></div><div style='float: left; width: 20%;'></div></div>	");
            htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 50px;'></div>");
            htmlString.Append($"<div style='float: left; width: 100%; background-color:white; border-radius: 20px;'><div style='padding-left: 100px; padding-right: 100px;'><div style='float: left; width: 100%;background-image: linear-gradient(to bottom right, #40602f, #81b365);color: white;height: 30px;border-radius: 5px;padding-top: 5px; padding-bottom: 5px; margin-bottom: 5px; border-bottom-right-radius: 10px; border-bottom-left-radius: 10px;'><center><strong>BUYER'S INFORMATION</strong></center></div></div><div style='float: left; width: 100%; margin-bottom: 10px;'></div><div style='padding: 20px;'><div style='float: left; width: 100%; padding-right: 10px;'><div style='float: left; width: 5%;'><strong>PA no.</strong></div><div style='float: left; width: 40%; padding-left: 10px;'><label>{model.PANo}</label><hr style='border-bottom: 1px solid black; margin: 0;'></div></div><div style='float: left; width: 100%; margin-bottom: 20px;'></div><div style='float: left; width: 100%;'><div style='float: left; width: 30%;'><div style='float: left; width: 35%;'><strong>Last Name:</strong></div><div style='float: left; width: 65%;'><label>{model.LastName}</label><hr style='border-bottom: 1px solid black; margin: 0;'></div></div><div style='float: left; width: 5%'>&nbsp</div><div style='float: left; width: 30%'><div style='float: left; width: 40%;'><strong>First Name:</strong></div><div style='float: left; width: 60%;'><label>{model.FirstName}</label><hr style='border-bottom: 1px solid black; margin: 0;'></div></div><div style='float: left; width: 5%'>&nbsp</div><div style='float: left; width: 30%'><div style='float: left; width: 40%;'><strong>Middle Name:</strong></div><div style='float: left; width: 60%;'><label>{model.MiddleName}</label><hr style='border-bottom: 1px solid black; margin: 0;'></div></div></div><div style='float: left; width: 100%; margin-bottom: 20px;'></div><div style='float: left; width: 100%;'><div style='float: left; width: 30%;'><div style='float: left; width: 35%;'><strong>Contact No:</strong></div><div style='float: left; width: 65%;'><label>{model.ContactNo}</label><hr style='border-bottom: 1px solid black; margin: 0;'></div></div><div style='float: left; width: 5%'>&nbsp</div><div style='float: left; width: 30%'><div style='float: left; width: 40%;'><strong>Home Address:</strong></div><div style='float: left; width: 60%;'><label>{model.HomeAddress}</label><hr style='border-bottom: 1px solid black; margin: 0;'></div></div><div style='float: left; width: 5%'>&nbsp</div><div style='float: left; width: 30%'><div style='float: left; width: 40%;'><strong>Office Address:</strong></div><div style='float: left; width: 60%;'><label>{model.OfficeAddress}&nbsp</label><hr style='border-bottom: 1px solid black; margin: 0;'></div></div></div><div style='float: left; width: 100%; margin-bottom: 20px;'></div><div style='float: left; width: 100%;'><div style='float: left; width: 30%;'><div style='float: left; width: 35%;'><strong>Occupation:</strong></div><div style='float: left; width: 65%;'><label>{model.Occupation}&nbsp</label><hr style='border-bottom: 1px solid black; margin: 0;'></div></div><div style='float: left; width: 5%'>&nbsp</div><div style='float: left; width: 30%'><div style='float: left; width: 40%;'><strong>Civil Status:</strong></div><div style='float: left; width: 60%;'><label>{model.CivilStatus}</label><hr style='border-bottom: 1px solid black; margin: 0;'></div></div><div style='float: left; width: 5%'>&nbsp</div><div style='float: left; width: 30%'><div style='float: left; width: 40%;'><strong>Date of Birth:</strong></div><div style='float: left; width: 60%;'><label>{model.BirthDate}</label><hr style='border-bottom: 1px solid black; margin: 0;'></div></div></div></div><div style='float: left; width: 100%; margin-bottom: 50px;'></div></div>");
            htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 50px;'></div>");
            htmlString.Append($"<div style='float: left; width: 100%; background-color:white; border-radius: 20px;'><div style='padding-left: 100px; padding-right: 100px;'><div style='float: left; width: 100%;background-image: linear-gradient(to bottom right, #40602f, #81b365);color: white;height: 30px;border-radius: 5px;padding-top: 5px; padding-bottom: 5px; margin-bottom: 5px; border-bottom-right-radius: 10px; border-bottom-left-radius: 10px;'><center><strong>IN CASE OF EMERGENCY CONTACT</strong></center></div></div><div style='float: left; width: 100%; margin-bottom: 10px;'></div><div style='padding: 20px;'><div style='float: left; width: 100%;'><div style='float: left; width: 30%;'><div style='float: left; width: 40%;'><strong>Contact Person:</strong></div><div style='float: left; width: 60%;'><label>{model.ContactPerson}&nbsp</label><hr style='border-bottom: 1px solid black; margin: 0;'></div></div><div style='float: left; width: 5%'>&nbsp</div><div style='float: left; width: 30%'><div style='float: left; width: 45%;'><strong>Contact Number:</strong></div><div style='float: left; width: 55%;'><label>{model.ContactPersonNo}&nbsp</label><hr style='border-bottom: 1px solid black; margin: 0;'></div></div><div style='float: left; width: 5%'>&nbsp</div><div style='float: left; width: 30%'><div style='float: left; width: 25%;'><strong>Relation:</strong></div><div style='float: left; width: 75%;'><label>{model.Relation}&nbsp</label><hr style='border-bottom: 1px solid black; margin: 0;'></div></div></div></div><div style='float: left; width: 100%; margin-bottom: 50px;'></div></div>");
            htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 50px;'></div>");
            htmlString.Append($"<div style='float: left; width: 100%; background-color:white; border-radius: 20px;'><div style='padding-left: 100px; padding-right: 100px;'><div style='float: left; width: 100%;background-image: linear-gradient(to bottom right, #40602f, #81b365);color: white;height: 30px;border-radius: 5px;padding-top: 5px; padding-bottom: 5px; margin-bottom: 5px; border-bottom-right-radius: 10px; border-bottom-left-radius: 10px;'><center><strong>LOT DESCRIPTION AND PRICE</strong></center></div></div><div style='float: left; width: 100%; margin-bottom: 10px;'></div><div style='padding: 20px;'><div style='float: left; width: 100%;'><div style='float: left; width: 30%;'><div style='float: left; width: 40%;'><strong>Area:</strong></div><div style='float: left; width: 60%;'><label>{model.Area}</label><hr style='border-bottom: 1px solid black; margin: 0;'></div></div><div style='float: left; width: 5%'>&nbsp</div><div style='float: left; width: 30%'><div style='float: left; width: 45%;'><strong>Type/Class:</strong></div><div style='float: left; width: 55%;'><label>{model.TypeClass}</label><hr style='border-bottom: 1px solid black; margin: 0;'></div></div><div style='float: left; width: 5%'>&nbsp</div><div style='float: left; width: 30%'><div style='float: left; width: 35%;'><strong>Sector/Block:</strong></div><div style='float: left; width: 65%;'><label>{model.SectorBlock}</label><hr style='border-bottom: 1px solid black; margin: 0;'></div></div></div><div style='float: left; width: 100%; margin-bottom: 20px;'></div><div style='float: left; width: 100%;'><div style='float: left; width: 30%;'><div style='float: left; width: 40%;'><strong>Lot Number/s:</strong></div><div style='float: left; width: 60%;'><label>{model.LotNo}</label><hr style='border-bottom: 1px solid black; margin: 0;'></div></div><div style='float: left; width: 5%'>&nbsp</div><div style='float: left; width: 30%'><div style='float: left; width: 45%;'><strong>Contract Price:</strong></div><div style='float: left; width: 55%;'><label>{model.ContractPrice}</label><hr style='border-bottom: 1px solid black; margin: 0;'></div></div><div style='float: left; width: 5%'>&nbsp</div><div style='float: left; width: 30%'><label>&nbsp</label></div></div><div style='float: left; width: 100%; margin-bottom: 20px;'></div><div style='float: left; width: 100%;'><div style='float: left; width: 50%;'><div style='float: left; width: 25%;'><strong>Payment Terms:</strong></div><div style='float: left; width: 75%;'><label>{model.PaymentTerms}</label><hr style='border-bottom: 1px solid black; margin: 0;'></div></div></div><div style='float: left; width: 100%; margin-bottom: 20px;'></div><div style='float: left; width: 100%;'><div style='float: left; width: 50%;'><div style='float: left; width: 25%;'><strong>Agent Name:</strong></div><div style='float: left; width: 75%;'><label>{model.AgentName}</label><hr style='border-bottom: 1px solid black; margin: 0;'></div></div></div></div><div style='float: left; width: 100%; margin-bottom: 50px;'></div></div>");
            htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 50px;'></div>");
            htmlString.Append("<div style='float: left; width: 100%; background-color: white; border-radius: 20px;' align='justify'><div style='padding: 20px;'><label>I hereby certify that the information stated in this form are true and correct. Further, I understand that I have thirty (30) calendar days to complete the required down payment. I will forfeit my reservation and chance to own the lot/s described in this application should i fail to complete my first payment after the 30th day.</label></div></div>");
            htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 50px;'></div>");
            htmlString.Append("<div style='float: left; width: 100%; background-color: white; border-radius: 20px;' align='justify'><div style='padding: 20px;'><label>ALL FOREGOING RULES AND REGULATION STATED UNDER THE FOREST LAKE PARKS TERMS AND CONDITION & LAWN AREA/ LEGACY OR ESTATE GUIDELINES ARE SUBJECT TO CHANGE FROM TIME TO TIME FOR THE EBST INTEREST OF ALL PARTIES CONCERNED.</label></div></div>");
            htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 50px;'></div>");
            htmlString.Append("<div style='float: left; width: 100%; background-color: white; border-radius: 20px;' align='justify'><div style='padding: 20px;'><label>I have read and agree to fully conform with all of the rules, stipulation and requirements stated in this Forest Lake Memorial Parks lawn lot/legacy or estate application form.</label><br><label>Note: Inclusive of maintenance care fund and VAT.</label></div></div>");

            htmlString.Append("</body>");

            htmlString.Append("</html> ");

            return htmlString.ToString();
        }
        //public ActionResult ReIssuePABAFStatus()
        //{
        //    return View();
        //}

        public async Task<MessageResponse> AdminReIssuePABAF(String orderRef)
        {
            MessageResponse result = new MessageResponse();

            AppConfig appConfig = _appConfigRepository.GetCode("SERVER_FILE_PATH");
            PaymentTransaction checkIfTransExist = _paymentTransactionRepository.GetByRefCode(orderRef);

            try
            {
                List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                EmailAttachmentViewModel attachment = new EmailAttachmentViewModel();


                TempLotBooking tempLotBooking = _tempLotBookingRepository.GetByReferenceCode(orderRef);
                PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(orderRef);

                ProspectInfo prospectInfo = await GetProspectInfo(tempLotBooking);
                BAFResponse bafForm = SetCustomerInfoBAF(tempLotBooking, paymentTransaction.PurchaseAgreementNumber, tempLotBooking.TotalPriceAmount - tempLotBooking.InventoryDiscount, prospectInfo);
                SetPDFAsEmailAttachment3(bafForm.BAFFormHTML, String.Format("{0} - BAF", paymentTransaction.PurchaseAgreementNumber), "BAF", "pdf", appConfig.Value, out attachment, tempLotBooking.ProjectCode);
                attachments.Add(attachment);

                attachment = new EmailAttachmentViewModel();

                String paForm = await SetPurchaseAgreementsForm(tempLotBooking, paymentTransaction.PurchaseAgreementNumber, bafForm.PaymentPlan, prospectInfo);
                SetPDFAsEmailAttachment3(paForm, String.Format("{0} - PURCHASE AGREEMENT FORM", paymentTransaction.PurchaseAgreementNumber), "PA", "pdf", appConfig.Value, out attachment, tempLotBooking.ProjectCode);
                attachments.Add(attachment);

                Customer cust = tempLotBooking.Customer;

                if (cust.IsSomething())
                {

                    if (cust.EmailAddress.IsSomething())
                    {
                        String message = String.Format("<html><b>Hi {0}</b> <br/><br/> Your lot booking was successful. <br/><br/> Attached file is your BAF and Purchase Agreement Forms. Please note that this is not the official BAF and Purchase Agreement Forms. </html>", String.Format("{0}, {1} {2}", tempLotBooking.Customer.LastName, tempLotBooking.Customer.FirstName, tempLotBooking.Customer.MiddleName));
                        String emailTo = cust.EmailAddress;
                        String emailSubject = "MyForestLake Lot Booking Successful";
                        await EmailSender.SendMailAsync(message, emailSubject, emailTo, attachments);
                    }

                    if (cust.MobileNumber.IsSomething())
                    {
                        await SMSUtility.Send(new SMSParam()
                        {
                            TemplateCode = "SMS_TEMPLATE_SUCCESSFUL_BOOKING",
                            PANo = paymentTransaction.PurchaseAgreementNumber,
                            MobileNumber = cust.MobileNumber,
                            CustomerName = cust.FirstName,
                            UserId = cust.UserId,
                            ReferenceNo = paymentTransaction.OrderRef
                        });
                    }

                    result.IsSuccessful = true;
                }
                else
                {
                    result.IsSuccessful = false;
                }

                //Send PA and BAF to Sales and Admin
                if (paymentTransaction.ProjectCode.IsSomething())
                {
                    //Set email of designated sales and admin
                    String supervisorProjectCode = "SALES_ADMIN_" + paymentTransaction.ProjectCode;
                    Reference supervisorEmail = _referenceRepository.GetByReferenceCode(supervisorProjectCode);
                    String emailTo = supervisorEmail.Name;

                    String message = String.Format("<html>The file attached is the unofficial Purchase Agreement Form and BAF of <b>{0} {1} {2}</b></html>", tempLotBooking.Customer.FirstName, tempLotBooking.Customer.MiddleName, tempLotBooking.Customer.LastName);
                    String emailSubject = "MyForestLake Lot Booking";
                    await EmailSender.SendMailAsync(message, emailSubject, emailTo, attachments);
                    result.IsSuccessful = true;
                }
                else
                {
                    result.IsSuccessful = false;
                }
            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                LogUtility.WriteLog(LogUtility.Types.Exception, "ReIssue PA and BAF", ex.Message);
            }

            return result;
        }
        public async Task<ActionResult> ReIssuePABAF()
        {
            var orderRef = Request.Params["OrderRef"];
            var status = "";

            AppConfig appConfig = _appConfigRepository.GetCode("SERVER_FILE_PATH");
            PaymentTransaction checkIfTransExist = _paymentTransactionRepository.GetByRefCode(orderRef);

            if (orderRef.IsSomething())
            {
                if (checkIfTransExist.IsSomething() && checkIfTransExist.PaymentFromId == 8)
                {
                    if (checkIfTransExist.Status == "0" || checkIfTransExist.Status == "S")
                    {
                        try
                        {
                            List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                            EmailAttachmentViewModel attachment = new EmailAttachmentViewModel();


                            TempLotBooking tempLotBooking = _tempLotBookingRepository.GetByReferenceCode(orderRef);
                            PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(orderRef);

                            ProspectInfo prospectInfo = await GetProspectInfo(tempLotBooking);
                            BAFResponse bafForm = SetCustomerInfoBAF(tempLotBooking, paymentTransaction.PurchaseAgreementNumber, tempLotBooking.TotalPriceAmount - tempLotBooking.InventoryDiscount, prospectInfo);
                            SetPDFAsEmailAttachment3(bafForm.BAFFormHTML, String.Format("{0} - BAF", paymentTransaction.PurchaseAgreementNumber), "BAF", "pdf", appConfig.Value, out attachment, tempLotBooking.ProjectCode);
                            attachments.Add(attachment);

                            attachment = new EmailAttachmentViewModel();

                            String paForm = await SetPurchaseAgreementsForm(tempLotBooking, paymentTransaction.PurchaseAgreementNumber, bafForm.PaymentPlan, prospectInfo);
                            SetPDFAsEmailAttachment3(paForm, String.Format("{0} - PURCHASE AGREEMENT FORM", paymentTransaction.PurchaseAgreementNumber), "PA", "pdf", appConfig.Value, out attachment, tempLotBooking.ProjectCode);
                            attachments.Add(attachment);

                            Customer cust = tempLotBooking.Customer;

                            if (cust.IsSomething())
                            {

                                if (cust.EmailAddress.IsSomething())
                                {
                                    String message = String.Format("<html><b>Hi {0}</b> <br/><br/> Your lot booking was successful. <br/><br/> Attached file is your BAF and Purchase Agreement Forms. Please note that this is not the official BAF and Purchase Agreement Forms. </html>", String.Format("{0}, {1} {2}", tempLotBooking.Customer.LastName, tempLotBooking.Customer.FirstName, tempLotBooking.Customer.MiddleName));
                                    String emailTo = cust.EmailAddress;
                                    String emailSubject = "MyForestLake Lot Booking Successful";
                                    await EmailSender.SendMailAsync(message, emailSubject, emailTo, attachments);
                                }

                                if (cust.MobileNumber.IsSomething())
                                {
                                    await SMSUtility.Send(new SMSParam()
                                    {
                                        TemplateCode = "SMS_TEMPLATE_SUCCESSFUL_BOOKING",
                                        PANo = paymentTransaction.PurchaseAgreementNumber,
                                        MobileNumber = cust.MobileNumber,
                                        CustomerName = cust.FirstName,
                                        UserId = cust.UserId,
                                        ReferenceNo = paymentTransaction.OrderRef
                                    });
                                }
                            }
                            else
                            {
                                ViewBag.Status = "F";
                                ViewBag.Message = "PA and BAF sending failed.";
                            }

                            //Send PA and BAF to Sales and Admin
                            if (paymentTransaction.ProjectCode.IsSomething())
                            {
                                //Set email of designated sales and admin
                                String supervisorProjectCode = "SALES_ADMIN_" + paymentTransaction.ProjectCode;
                                Reference supervisorEmail = _referenceRepository.GetByReferenceCode(supervisorProjectCode);
                                String emailTo = supervisorEmail.Name;

                                #region Supervisors Email Address
                                //if (paymentTransaction.ProjectCode == "BAC")
                                //{
                                //    emailTo = "bcd.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "BAG")
                                //{
                                //    emailTo = "bgo.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "BAU")
                                //{
                                //    emailTo = "bau.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "BAY")
                                //{
                                //    emailTo = "byb.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "BIN")
                                //{
                                //    emailTo = "bin.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "CAP")
                                //{
                                //    emailTo = "cap.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "CD2")
                                //{
                                //    emailTo = "cdo.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "DIG")
                                //{
                                //    emailTo = "dig.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "DV3")
                                //{
                                //    emailTo = "dav3.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "FLO")
                                //{
                                //    emailTo = "flo.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "GEN")
                                //{
                                //    emailTo = "ges.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "ILO")
                                //{
                                //    emailTo = "ilo.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "KOR")
                                //{
                                //    emailTo = "kor.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "LEG")
                                //{
                                //    emailTo = "leg.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "MAN")
                                //{
                                //    emailTo = "mgn.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "MNG")
                                //{
                                //    emailTo = "mng.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "MSQ")
                                //{
                                //    emailTo = "mlq.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "ORA")
                                //{
                                //    emailTo = "ora.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "POZ")
                                //{
                                //    emailTo = "poz.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "SCC")
                                //{
                                //    emailTo = "scp.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "SIB")
                                //{
                                //    emailTo = "sib.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "SJL")
                                //{
                                //    emailTo = "lau.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "SJN")
                                //{
                                //    emailTo = "sje.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "SLE")
                                //{
                                //    emailTo = "sle.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "SMB")
                                //{
                                //    emailTo = "smb.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "STR")
                                //{
                                //    emailTo = "str.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "TAG")
                                //{
                                //    emailTo = "tag.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "TAR")
                                //{
                                //    emailTo = "tar.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "TLV")
                                //{
                                //    emailTo = "tal.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "URD")
                                //{
                                //    emailTo = "urd.sas@forestlakeparks.com";
                                //}
                                //if (paymentTransaction.ProjectCode == "ZM2")
                                //{
                                //    emailTo = "zam.sas@forestlakeparks.com";
                                //}
                                #endregion

                                String message = String.Format("<html>The file attached is the unofficial Purchase Agreement Form and BAF of <b>{0} {1} {2}</b></html>", tempLotBooking.Customer.FirstName, tempLotBooking.Customer.MiddleName, tempLotBooking.Customer.LastName);
                                String emailSubject = "MyForestLake Lot Booking";
                                await EmailSender.SendMailAsync(message, emailSubject, emailTo, attachments);
                                ViewBag.Status = "S";
                                ViewBag.Message = "PA and BAF sent successfully.";
                            }
                            else
                            {
                                ViewBag.Status = "F";
                                ViewBag.Message = "PA and BAF sending failed.";
                            }
                        }
                        catch (Exception ex)
                        {
                            ViewBag.Status = "F";
                            ViewBag.Message = "PA and BAF sending failed.";
                            LogUtility.WriteLog(LogUtility.Types.Exception, "ReIssue PA and BAF", ex.Message);
                        }
                    }
                    else
                    {
                        ViewBag.Status = "F";
                        ViewBag.Message = "This transaction is unpaid.";
                    }
                }
                else
                {
                    ViewBag.Status = "F";
                    ViewBag.Message = "Order Reference No not found.";
                }
            }

            return View();
        }
        #endregion
    }
}