using ForestLake.BPS.Repository.Implementation;
using ForestLake.BPS.Repository.Interface;
using ForestLake.BPS.Web.APIs;
using ForestLake.BPS.Web.Utilities;
using ForestLake.BPS.Web.Areas.HeadOffice.Controllers;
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
using System.Web.Http;
using System.Web;
using System.Web.Mvc;
using System.Threading;
using System.Drawing;
using System.Net;
using System.Net.NetworkInformation;

namespace ForestLake.BPS.Web.Controllers
{
    public class PaymentController : Controller
    {
        private PayPal.Api.Payment paypalpayment;

        private readonly IAppConfigRepository _appConfigRepository;
        private readonly IPaymentTransactionRepository _paymentTransactionRepository;
        private readonly ITempLotBookingRepository _tempLotBookingRepository;
        private readonly IUserRepository _userRepository;
        private readonly IIntermentAppointmentRepository _intermentAppointmentRepository;
        private readonly IReferenceRepository _referenceRepository;
        private readonly ICustomerRepository _customerRepository;
        private readonly PayPal.Api.APIContext apiContext;
        private readonly IPaymentTransactionHeaderRepository _PaymentTransactionHeaderRepository;
        private readonly ICartDetailsRepository _CartDetailsRepository;
        private readonly ITempLotTransactionRepository _tempLotTransactionRepository;
        private readonly ILotBookingLogsRepository _lotBookingLogsRepository;

        public PaymentController()
        {
            apiContext = PaypalConfiguration.GetAPIContext();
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
            _lotBookingLogsRepository = new LotBookingLogsRepository(context);
        }

        #region Redirection Pages

        public ActionResult Index()
        {
            return View();
        }

        public async Task<ActionResult> Success()
        {
            if (!WebAuthObject.IsProductionStage)
            {
                var orderRef = Request.QueryString["Ref"].IsSomething() ? Request.QueryString["Ref"].ToString() : String.Empty;
                PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(orderRef);
                DataFeedHandling("0", paymentTransaction, false);


                //send email to supervisors
                String supervisorProjectCode = "SALES_ADMIN_" + paymentTransaction.ProjectCode;
                Reference supervisorEmail = _referenceRepository.GetByReferenceCode(supervisorProjectCode);

                String Message = String.Format("<html><label>Good Day, Sales Admin Supervisor!</label> <br/><br/> <label>This is to notify you that a customer has paid a successful online transaction on <b>{1}</b> with Reference No: <b>{0}</b>. Please be informed that this transaction must issue an official receipt as soon as possible.</label> <br/><br/> <label>Thank you and God bless,</label> <br/> <label>MyForestLake Customer Portal</label></html>", paymentTransaction.OrderRef, paymentTransaction.CreatedDate.ToString("dddd, dd MMMM yyyy"));
                String EmailSubject = "MyForestLake Customer Portal Notification";
                String EmailTo = supervisorEmail.Name;
                await EmailSender.SendMailAsync(Message, EmailSubject, EmailTo, null);

                Customer customer = _customerRepository.GetByUsername(paymentTransaction.CreatedBy);
                if (customer.IsSomething())
                {
                    //Send Email
                    //String message = String.Format("<html><body><h3>Hi {0}. <br>We have received your payment of P{1} for PA {2} on {3}. <br>Thank you!</h3></body></html>", customer.FirstName, paymentTransaction.Amount, paymentTransaction.PurchaseAgreementNumber, paymentTransaction.LastModifiedDate);
                    String emailTo = customer.EmailAddress;
                    String emailSubject = "MyForestLake Customer Portal Notification";
                    string Htmlbody = EmailSender.soaEmailBody(customer.FullName, paymentTransaction.LastModifiedDate, paymentTransaction.PurchaseAgreementNumber, paymentTransaction.OrderRef, "PHP " + paymentTransaction.Amount.ToString("#,##.00"));
                    List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                    await EmailSender.SendMailAsync(Htmlbody, emailSubject, emailTo, attachments);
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
            }
            return View();
        }

        public ActionResult Cancelled()
        {
            if (!WebAuthObject.IsProductionStage)
            {
                var orderRef = Request.QueryString["Ref"].IsSomething() ? Request.QueryString["Ref"].ToString() : String.Empty;
                PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(orderRef);
                DataFeedHandling("1", paymentTransaction, true);
            }
            return View();
        }

        public ActionResult Failed()
        {
            if (!WebAuthObject.IsProductionStage)
            {
                var orderRef = Request.QueryString["Ref"].IsSomething() ? Request.QueryString["Ref"].ToString() : String.Empty;
                PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(orderRef);
                DataFeedHandling("1", paymentTransaction, false);
            }
            return View();
        }

        public async Task<String> GetDragonPayStatus(string orderRef)
        {
            return await APIHandler.GetDragonPayStatus("FORESTLAKE", "t4u2ifVLSjvqp16", "113");
        }

        public static async Task<String> GetDragonpayTransactionStatusAsync(string OrderRef)
        {
            String result = String.Empty;

            using (HttpClient client = new HttpClient())
            {
                try
                {
                    //Test Account
                    string dragonpayGetTransactionStatusURL = WebAuthObject.DragonpayGetTransactionStatusURL;
                    string merchantid = WebAuthObject.DragonPayUsername;
                    string password = WebAuthObject.DragonPayPassword;

                    string resultUrl = String.Format("{0}{1}{2}{3}{4}{5}{6}", dragonpayGetTransactionStatusURL, "&merchantid=", merchantid, "&merchantpwd=", password, "&txnid=", OrderRef);

                    client.BaseAddress = new Uri(resultUrl);
                    client.DefaultRequestHeaders.Accept.Clear();
                    client.DefaultRequestHeaders.Accept.Add(new System.Net.Http.Headers.MediaTypeWithQualityHeaderValue("application/json"));

                    HttpResponseMessage clientResponse = await client.GetAsync(resultUrl);


                    if (clientResponse.IsSuccessStatusCode)
                    {
                        var messageResult = clientResponse.Content.ReadAsStringAsync().Result;

                        if (messageResult.IsSomething())
                        {
                            result = messageResult;
                        }
                    }
                }
                catch (Exception ex)
                {

                    LogUtility.WriteLog(LogUtility.Types.Exception, "GetDragonpayTransactionStatusAsync", ex.Message);
                }

            }

            return result;
        }

        public async Task<ActionResult> DragonpayProcessPendingTransaction()
        {
            //String digest = GetSHA1Digest(String.Format("{0}:{1}:{2}:{3}:{4}",
            //   Request[“txnid”].ToString(),
            //   Request[“refno”].ToString(),
            //   Request[“status”].ToString(),
            //   Request[“message”].ToString(),
            //   Application[“secretkey”].ToString()));

            var orderRef = Request.Params["txnid"];
            var status = Request.Params["status"];
            var param1 = Request.Params["param1"];
            string dragonpayRefNo = Request.Params["refno"];
            //var dragonPayStatus = await GetDragonpayTransactionStatusAsync(orderRef);
            string dragonPayStatus = await APIHandler.GetDragonPayStatus("FORESTLAKE", "t4u2ifVLSjvqp16", orderRef);

            BookingMessageViewModel model = new BookingMessageViewModel();
            model.IsPaidOnline = true;

            if (status == "S" && param1 == "LB")
            {
                PaymentTransaction paymentTransactionStatus = _paymentTransactionRepository.GetByPaymentHeaderId(Convert.ToInt32(orderRef));
                if (dragonPayStatus == "S")
                {
                    var header = _PaymentTransactionHeaderRepository.GetById(Convert.ToInt32(orderRef));

                    foreach (var item in header.PaymentTransactions.ToList())
                    {
                        if (item.Status != "S")
                        {
                            PaymentTransaction paymentTransactions = _paymentTransactionRepository.GetByRefCode(item.OrderRef);
                            PaymentTransaction trans = _paymentTransactionRepository.GetByRefCode(item.OrderRef);
                            DragonpayDataFeedHandling(trans);
                            await CreatePMSContract(item.OrderRef);

                            //Remove items from cart
                            User user = _userRepository.GetByUsername(item.CreatedBy);
                            List<CartDetails> CartDetailsList = _CartDetailsRepository.GetBySiteUsername(item.ProjectCode, user.Id).ToList();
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
                                        tempLotData.ExpirationDate = DateTime.Now.AddMinutes(-1);
                                        _tempLotTransactionRepository.Update(tempLotData);
                                    }
                                }
                            }

                            TempLotBooking tempLotBookingModel = _tempLotBookingRepository.GetByReferenceCode(item.OrderRef);
                            String updateLotStatusURL = "api/Reference/UpdateLotStatusOnline";

                            UpdateLotStatusModel updateLot = new UpdateLotStatusModel()
                            {
                                Id = tempLotBookingModel.LotId,
                                Key = tempLotBookingModel.LotKey,
                                StatusCode = "LOT_STATUS_B",
                                ProjectCode = tempLotBookingModel.ProjectCode
                            };

                            await APIHandler.PostToPMS<UpdateLotStatusModel>(updateLotStatusURL, updateLot);

                            PaymentTransaction transaction = _paymentTransactionRepository.GetByRefCode(item.OrderRef);
                            if (transaction.IsSomething())
                            {
                                BookingSuccessViewModel ListPaReference = new BookingSuccessViewModel();
                                ListPaReference.PANo = transaction.PurchaseAgreementNumber;
                                ListPaReference.RefNo = transaction.OrderRef;
                                model.BookingList.Add(ListPaReference);

                                Customer customer = _customerRepository.GetByUsername(trans.CreatedBy);
                                if (customer.IsSomething())
                                {
                                    String paymentPlanURL = String.Format("api/Reference/GetProjectPaymentPlansForOnline?projectCode={0}", trans.TempLotBooking.ProjectCode);

                                    List<PMSPaymentPlanModel> paymentPlans = await APIHandler.GetPMSList<PMSPaymentPlanModel>(paymentPlanURL);

                                    PMSPaymentPlanModel paymentPlan = new PMSPaymentPlanModel();

                                    if (paymentPlans.IsSomething() && paymentPlans.Any())
                                    {
                                        paymentPlan = paymentPlans.Find(x => x.PaymentPlan.Id == trans.TempLotBooking.PaymentPlanId);
                                    }

                                    String emailTo = customer.EmailAddress;
                                    if (emailTo.IsSomething())
                                    {
                                        String emailSubject = "MyForestLake Customer Portal Notification";
                                        string Htmlbody = EmailSender.LotPurchaseEmailBody(customer.FullName, trans.LastModifiedDate, trans.PurchaseAgreementNumber,
                                        trans.OrderRef, "PHP " + trans.Amount.ToString("#,##.00"),
                                        paymentPlan.Description);

                                        List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                                        await EmailSender.SendMailAsync(Htmlbody, emailSubject, emailTo, attachments);
                                    }
                                }
                            }
                        }
                    }
                }
                else
                {
                    Response.Redirect("~/Home");
                }
            }
            else if (status == "S" && param1 == "SOA")
            {
                if (dragonPayStatus == "S")
                {
                    PaymentTransaction paymentTransactions = _paymentTransactionRepository.GetByRefCode(orderRef);

                    if (paymentTransactions.Status == "0")
                    {
                        Response.Redirect("~/Home");
                    }
                    else
                    {
                        DataFeedHandling("0", paymentTransactions, false);

                        Customer customer = _customerRepository.GetByUsername(paymentTransactions.CreatedBy);
                        if (customer.IsSomething())
                        {
                            String emailTo = customer.EmailAddress;
                            String emailSubject = "MyForestLake Customer Portal Notification";
                            string Htmlbody = EmailSender.soaEmailBody(customer.FullName, paymentTransactions.LastModifiedDate, paymentTransactions.PurchaseAgreementNumber, paymentTransactions.OrderRef, "PHP " + paymentTransactions.Amount.ToString("#,##.00"));
                            List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                            await EmailSender.SendMailAsync(Htmlbody, emailSubject, emailTo, attachments);

                            await SMSUtility.Send(new SMSParam()
                            {
                                TemplateCode = "SMS_SUCCESSFUL_SOA_PAYMENT",
                                Amount = paymentTransactions.Amount.ToString("#,##.00"),
                                PANo = paymentTransactions.PurchaseAgreementNumber.IsSomething() ? paymentTransactions.PurchaseAgreementNumber : String.Empty,
                                MobileNumber = customer.MobileNumber,
                                CustomerName = customer.FirstName,
                                UserId = customer.UserId,
                                ReferenceNo = paymentTransactions.OrderRef
                            });
                        }
                    }
                }
                else
                {
                    Response.Redirect("~/Home");
                }
            }

            return View();
        }
        public static async Task<String> ChangeToBookedStatus(Guid lotId, string lotKey, string projectCode)
        {
            String result = String.Empty;
            String updateLotStatusURL = "api/Reference/UpdateLotStatusOnline";

            UpdateLotStatusModel updateLot = new UpdateLotStatusModel()
            {
                Id = lotId,
                Key = lotKey,
                StatusCode = "LOT_STATUS_B",
                ProjectCode = projectCode
            };

            await APIHandler.PostToPMS<UpdateLotStatusModel>(updateLotStatusURL, updateLot);

            return result;
        }
        public async Task<ActionResult> BookingStatus()
        {
            var orderRef = Request.Params["txnid"];
            var status = Request.Params["status"];
            string dragonpayRefNo = Request.Params["refno"];
            var param1 = Request.Params["param1"];
            var param2 = Request.Params["param2"];
            var email = Request.Params["email"];
            var isPaidOnline = Request.QueryString["IsPaid"].IsSomething() ? Request.QueryString["IsPaid"].AsBoolean() : true;

            BookingMessageViewModel model = new BookingMessageViewModel();
            model.IsPaidOnline = isPaidOnline;

            //var dragonPayStatus = await GetDragonpayTransactionStatusAsync(orderRef);
            //var dragonPayStatus = "S";

            string dragonPayStatus = await APIHandler.GetDragonPayStatus("FORESTLAKE", "t4u2ifVLSjvqp16", orderRef);

            if (status == "S" && param1 == "LB")
            {
                PaymentTransaction paymentTransactionStatus = _paymentTransactionRepository.GetByPaymentHeaderId(Convert.ToInt32(orderRef));
                if (dragonPayStatus == "S")
                {
                    var header = _PaymentTransactionHeaderRepository.GetById(Convert.ToInt32(orderRef));

                    foreach (var item in header.PaymentTransactions.ToList())
                    {
                        if (item.Status != "S")
                        {
                            PaymentTransaction paymentTransactions = _paymentTransactionRepository.GetByRefCode(item.OrderRef);
                            PaymentTransaction trans = _paymentTransactionRepository.GetByRefCode(item.OrderRef);
                            DragonpayDataFeedHandling(trans);
                            await CreatePMSContract(item.OrderRef);

                            //Remove items from cart
                            User user = _userRepository.GetByUsername(item.CreatedBy);
                            List<CartDetails> CartDetailsList = _CartDetailsRepository.GetBySiteUsername(item.ProjectCode, user.Id).ToList();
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
                                        tempLotData.ExpirationDate = DateTime.Now.AddMinutes(-1);
                                        _tempLotTransactionRepository.Update(tempLotData);
                                    }
                                }
                            }

                            TempLotBooking tempLotBookingModel = _tempLotBookingRepository.GetByReferenceCode(item.OrderRef);
                            String updateLotStatusURL = "api/Reference/UpdateLotStatusOnline";

                            UpdateLotStatusModel updateLot = new UpdateLotStatusModel()
                            {
                                Id = tempLotBookingModel.LotId,
                                Key = tempLotBookingModel.LotKey,
                                StatusCode = "LOT_STATUS_B",
                                ProjectCode = tempLotBookingModel.ProjectCode
                            };

                            await APIHandler.PostToPMS<UpdateLotStatusModel>(updateLotStatusURL, updateLot);

                            PaymentTransaction transaction = _paymentTransactionRepository.GetByRefCode(item.OrderRef);
                            if (transaction.IsSomething())
                            {
                                //Create Lot Booking Logs
                                LotBookingLogs browser = _lotBookingLogsRepository.GetBrowserUsed(tempLotBookingModel.CreatedBy, tempLotBookingModel.LotId.ToString());
                                LotBookingLogs lotBookingLogs = new LotBookingLogs()
                                {
                                    LotId = tempLotBookingModel.LotId.ToString(),
                                    LotKey = tempLotBookingModel.LotKey,
                                    ProjectCode = tempLotBookingModel.ProjectCode,
                                    Subject = "Customer Portal Lot Booking",
                                    Detail = "The lot: " + tempLotBookingModel.LotId.ToString() + "_" + tempLotBookingModel.LotKey + " has been booked successfully by: " + tempLotBookingModel.CreatedBy,
                                    Browser = browser.Browser,
                                    Device = "Desktop",
                                    HostName = Dns.GetHostName(),
                                    IpAddress = Dns.GetHostByName(Dns.GetHostName()).AddressList[0].ToString(),
                                    MacAddress = (
                                        from nic in NetworkInterface.GetAllNetworkInterfaces()
                                        where nic.OperationalStatus == OperationalStatus.Up
                                        select nic.GetPhysicalAddress().ToString()
                                    ).FirstOrDefault(),
                                    TempLotBookingId = tempLotBookingModel.Id,
                                    CreatedBy = WebAuthObject.AuthenticatedUser.UN,
                                    IsSuccess = true,
                                };

                                _lotBookingLogsRepository.Create(lotBookingLogs);

                                BookingSuccessViewModel ListPaReference = new BookingSuccessViewModel();
                                ListPaReference.PANo = transaction.PurchaseAgreementNumber;
                                ListPaReference.RefNo = transaction.OrderRef;
                                model.BookingList.Add(ListPaReference);

                                //send email to supervisors
                                String supervisorProjectCode = "SALES_ADMIN_" + trans.ProjectCode;
                                Reference supervisorEmail = _referenceRepository.GetByReferenceCode(supervisorProjectCode);

                                String Message = String.Format("<html><label>Good Day, Sales Admin Supervisor!</label> <br/><br/> <label>This is to notify you that a customer has paid a successful online transaction on <b>{1}</b> with Reference No: <b>{0}</b>. Please be informed that this transaction must issue an official receipt as soon as possible.</label> <br/><br/> <label>Thank you and God bless,</label> <br/> <label>MyForestLake Customer Portal</label></html>", trans.OrderRef, trans.CreatedDate.ToString("dddd, dd MMMM yyyy"));
                                String EmailSubject = "MyForestLake Customer Portal Notification";
                                String EmailTo = supervisorEmail.Name;
                                await EmailSender.SendMailAsync(Message, EmailSubject, EmailTo, null);

                                Customer customer = _customerRepository.GetByUsername(trans.CreatedBy);
                                if (customer.IsSomething())
                                {
                                    String paymentPlanURL = String.Format("api/Reference/GetProjectPaymentPlansForOnline?projectCode={0}", trans.TempLotBooking.ProjectCode);

                                    List<PMSPaymentPlanModel> paymentPlans = await APIHandler.GetPMSList<PMSPaymentPlanModel>(paymentPlanURL);

                                    PMSPaymentPlanModel paymentPlan = new PMSPaymentPlanModel();

                                    if (paymentPlans.IsSomething() && paymentPlans.Any())
                                    {
                                        paymentPlan = paymentPlans.Find(x => x.PaymentPlan.Id == trans.TempLotBooking.PaymentPlanId);
                                    }

                                    String emailTo = customer.EmailAddress;
                                    if (emailTo.IsSomething())
                                    {
                                        String emailSubject = "MyForestLake Customer Portal Notification";
                                        string Htmlbody = EmailSender.LotPurchaseEmailBody(customer.FullName, trans.LastModifiedDate, trans.PurchaseAgreementNumber,
                                        trans.OrderRef, "PHP " + trans.Amount.ToString("#,##.00"),
                                        paymentPlan.Description);

                                        List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                                        await EmailSender.SendMailAsync(Htmlbody, emailSubject, emailTo, attachments);
                                    }
                                }
                            }
                        }
                    }
                }
                else
                {
                    Response.Redirect("~/Home");
                }
            }
            else if (status == "P" && param1 == "LB")
            {
                if (dragonPayStatus == "S")
                {
                    Response.Redirect("~/Home");
                }

                var header = _PaymentTransactionHeaderRepository.GetById(Convert.ToInt32(orderRef));
                foreach (var item in header.PaymentTransactions)
                {
                    PaymentTransaction paymentTransactions = _paymentTransactionRepository.GetByRefCode(item.OrderRef);
                    paymentTransactions.PaymentRef = dragonpayRefNo;
                    DragonpayDataFeedHandling(paymentTransactions);

                    //Remove items from cart
                    User customer = _userRepository.GetByUsername(item.CreatedBy);
                    List<CartDetails> CartDetailsList = _CartDetailsRepository.GetBySiteUsername(item.ProjectCode, customer.Id).ToList();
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
                                tempLotData.ExpirationDate = DateTime.Now.AddMinutes(-1);
                                _tempLotTransactionRepository.Update(tempLotData);
                            }
                        }
                    }

                    TempLotBooking tempLotBookingModel = _tempLotBookingRepository.GetByReferenceCode(item.OrderRef);
                    String updateLotStatusURL = "api/Reference/UpdateLotStatusOnline";
                    UpdateLotStatusModel updateLot = new UpdateLotStatusModel()
                    {
                        Id = tempLotBookingModel.LotId,
                        Key = tempLotBookingModel.LotKey,
                        ProjectCode = tempLotBookingModel.ProjectCode,
                        StatusCode = "LOT_STATUS_BO"
                    };

                    await APIHandler.PostToPMS<UpdateLotStatusModel>(updateLotStatusURL, updateLot);

                    if (paymentTransactions.IsSomething())
                    {
                        BookingSuccessViewModel ListPaReference = new BookingSuccessViewModel();
                        ListPaReference.RefNo = paymentTransactions.OrderRef;
                        ListPaReference.DragonpayRefNo = paymentTransactions.PaymentRef;
                        model.BookingList.Add(ListPaReference);
                    }
                }
            }

            else if (status == "S" && param1 == "SOA")
            {
                PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(orderRef);

                if (dragonPayStatus == "S")
                {
                    //send email to supervisors
                    String supervisorProjectCode = "SALES_ADMIN_" + paymentTransaction.ProjectCode;
                    Reference supervisorEmail = _referenceRepository.GetByReferenceCode(supervisorProjectCode);

                    String Message = String.Format("<html><label>Good Day, Sales Admin Supervisor!</label> <br/><br/> <label>This is to notify you that a customer has paid a successful online transaction on <b>{1}</b> with Reference No: <b>{0}</b>. Please be informed that this transaction must issue an official receipt as soon as possible.</label> <br/><br/> <label>Thank you and God bless,</label> <br/> <label>MyForestLake Customer Portal</label></html>", paymentTransaction.OrderRef, paymentTransaction.CreatedDate.ToString("dddd, dd MMMM yyyy"));
                    String EmailSubject = "MyForestLake Customer Portal Notification";
                    String EmailTo = supervisorEmail.Name;
                    await EmailSender.SendMailAsync(Message, EmailSubject, EmailTo, null);

                    if (paymentTransaction.Status == "0")
                    {
                        Response.Redirect("~/Home");
                    }
                    else
                    {
                        paymentTransaction.PaymentRef = dragonpayRefNo;
                        DataFeedHandling("0", paymentTransaction, false);

                        Customer customer = _customerRepository.GetByUsername(paymentTransaction.CreatedBy);
                        if (customer.IsSomething())
                        {
                            //send email to customer
                            String emailTo = customer.EmailAddress;
                            String emailSubject = "MyForestLake Customer Portal Notification";
                            string Htmlbody = EmailSender.soaEmailBody(customer.FullName, paymentTransaction.LastModifiedDate, paymentTransaction.PurchaseAgreementNumber, paymentTransaction.OrderRef, "PHP " + paymentTransaction.Amount.ToString("#,##.00"));
                            List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                            await EmailSender.SendMailAsync(Htmlbody, emailSubject, emailTo, attachments);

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


                            model = new BookingMessageViewModel()
                            {
                                PANo = paymentTransaction.PurchaseAgreementNumber,
                                RefNo = paymentTransaction.OrderRef,
                                Status = status
                            };
                        }
                    }
                }
                else
                {
                    Response.Redirect("~/Home");
                }

            }
            else if (status == "P" && param1 == "SOA")
            {
                PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(orderRef);

                if (dragonPayStatus == "S")
                {
                    Response.Redirect("~/Home");
                }
                paymentTransaction.PaymentRef = dragonpayRefNo;
                DragonpayDataFeedHandling(paymentTransaction);
            }
            else if (status == "S" && param1 == "SOA_EXPRESS")
            {
                PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(orderRef);

                if (dragonPayStatus == "S")
                {
                    if (paymentTransaction.Status == "0")
                    {
                        Response.Redirect("~/SoaPayment/Expired");
                    }
                    else
                    {
                        Response.Redirect("~/SoaPayment/Success?TransactionStatus=" + status + "&DragonpayStatus=" + dragonPayStatus + "&OrderRef=" + orderRef + "&DragonpayRefNo=" + dragonpayRefNo + "&Email=" + email + "&Param1=" + param1);
                    }
                }
            }
            else if (status != "S" && param1 == "SOA_EXPRESS")
            {
                Response.Redirect("~/SoaPayment/Failed?TransactionStatus=" + status + "&DragonpayStatus=" + dragonPayStatus + "&OrderRef=" + orderRef + "&DragonpayRefNo=" + dragonpayRefNo + "&Email=" + email + "&Param1=" + param1);
            }

            return View(model);
        }
        //yson
        public async Task<ActionResult> BookingSuccess()
        {
            var orderRef = Request.QueryString["Ref"].IsSomething() ? Request.QueryString["Ref"].ToString() : String.Empty;
            var isPaidOnline = Request.QueryString["IsPaid"].IsSomething() ? Request.QueryString["IsPaid"].AsBoolean() : true;
            var IsOffice = Request.QueryString["IsOffice"].IsSomething() ? Request.QueryString["IsOffice"].AsBoolean() : true;

            BookingMessageViewModel model = new BookingMessageViewModel();
            model.IsPaidOnline = isPaidOnline;
            var header = _PaymentTransactionHeaderRepository.GetById(Convert.ToInt32(orderRef));
            if (header != null)
            {

                header.IsPaid = true;
                var headerUpdate = _PaymentTransactionHeaderRepository.Update(header);
                if (headerUpdate.IsSuccessful)
                {
                    List<CartDetails> CartToDelete = new List<CartDetails>();

                    foreach (var item in header.PaymentTransactions.ToList())
                    {

                        if (isPaidOnline)
                        {
                            PaymentTransaction trans = _paymentTransactionRepository.GetByRefCode(item.OrderRef);
                            TempLotBooking tempLotBookingModel = _tempLotBookingRepository.GetByReferenceCode(item.OrderRef);
                            DataFeedHandling("0", trans, false);
                            await CreatePMSContract(trans.OrderRef);

                            //Create Lot Booking Logs
                            LotBookingLogs browser = _lotBookingLogsRepository.GetBrowserUsed(tempLotBookingModel.CreatedBy, tempLotBookingModel.LotId.ToString());
                            LotBookingLogs lotBookingLogs = new LotBookingLogs()
                            {
                                LotId = tempLotBookingModel.LotId.ToString(),
                                LotKey = tempLotBookingModel.LotKey,
                                ProjectCode = tempLotBookingModel.ProjectCode,
                                Subject = "Customer Portal Lot Booking",
                                Detail = "The lot: " + tempLotBookingModel.LotId.ToString() + "_" + tempLotBookingModel.LotKey + " has been booked successfully by: " + tempLotBookingModel.CreatedBy,
                                Browser = browser.Browser,
                                Device = "Desktop",
                                HostName = Dns.GetHostName(),
                                IpAddress = Dns.GetHostByName(Dns.GetHostName()).AddressList[0].ToString(),
                                MacAddress = (
                                    from nic in NetworkInterface.GetAllNetworkInterfaces()
                                    where nic.OperationalStatus == OperationalStatus.Up
                                    select nic.GetPhysicalAddress().ToString()
                                ).FirstOrDefault(),
                                TempLotBookingId = tempLotBookingModel.Id,
                                CreatedBy = WebAuthObject.AuthenticatedUser.UN,
                                IsSuccess = true,
                            };

                            _lotBookingLogsRepository.Create(lotBookingLogs);

                            //send email to supervisors
                            String supervisorProjectCode = "SALES_ADMIN_" + trans.ProjectCode;
                            Reference supervisorEmail = _referenceRepository.GetByReferenceCode(supervisorProjectCode);

                            String Message = String.Format("<html><label>Good Day, Sales Admin Supervisor!</label> <br/><br/> <label>This is to notify you that a customer has paid a successful online transaction on <b>{1}</b> with Reference No: <b>{0}</b>. Please be informed that this transaction must issue an official receipt as soon as possible.</label> <br/><br/> <label>Thank you and God bless,</label> <br/> <label>MyForestLake Customer Portal</label></html>", trans.OrderRef, trans.CreatedDate.ToString("dddd, dd MMMM yyyy"));
                            String EmailSubject = "MyForestLake Customer Portal Notification";
                            String EmailTo = supervisorEmail.Name;
                            await EmailSender.SendMailAsync(Message, EmailSubject, EmailTo, null);

                            //Remove items from cart
                            User customers = _userRepository.GetByUsername(item.CreatedBy);
                            List<CartDetails> CartDetailsList = _CartDetailsRepository.GetBySiteUsername(item.ProjectCode, customers.Id).ToList();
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
                                        tempLotData.ExpirationDate = DateTime.Now.AddMinutes(-1);
                                        _tempLotTransactionRepository.Update(tempLotData);
                                    }
                                }
                            }


                            PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(item.OrderRef);

                            if (paymentTransaction.IsSomething())
                            {

                                BookingSuccessViewModel ListPaReference = new BookingSuccessViewModel();
                                ListPaReference.PANo = paymentTransaction.PurchaseAgreementNumber.IsSomething() ? paymentTransaction.PurchaseAgreementNumber : "-";
                                ListPaReference.RefNo = paymentTransaction.OrderRef;
                                model.BookingList.Add(ListPaReference);

                                Customer customer = _customerRepository.GetByUsername(paymentTransaction.CreatedBy);

                                if (customer.IsSomething())
                                {
                                    //Send Email
                                    //String message = String.Format("<html><body><h3>Hi {0}. <br>We have received your payment of P{1} for PA {2} on {3}. <br>Thank you!</h3></body></html>", customer.FirstName, paymentTransaction.Amount, paymentTransaction.PurchaseAgreementNumber, paymentTransaction.LastModifiedDate);

                                    //String emailTo = customer.EmailAddress;


                                    String paymentPlanURL = String.Format("api/Reference/GetProjectPaymentPlansForOnline?projectCode={0}", paymentTransaction.TempLotBooking.ProjectCode);

                                    List<PMSPaymentPlanModel> paymentPlans = await APIHandler.GetPMSList<PMSPaymentPlanModel>(paymentPlanURL);

                                    PMSPaymentPlanModel paymentPlan = new PMSPaymentPlanModel();

                                    if (paymentPlans.IsSomething() && paymentPlans.Any())
                                    {
                                        paymentPlan = paymentPlans.Find(x => x.PaymentPlan.Id == paymentTransaction.TempLotBooking.PaymentPlanId);
                                    }

                                    String emailTo = customer.EmailAddress;
                                    if (emailTo.IsSomething())
                                    {
                                        String emailSubject = "MyForestLake Customer Portal Notification";
                                        string Htmlbody = EmailSender.LotPurchaseEmailBody(customer.FullName, paymentTransaction.LastModifiedDate, paymentTransaction.PurchaseAgreementNumber,
                                        paymentTransaction.OrderRef, "PHP " + paymentTransaction.Amount.ToString("#,##.00"),
                                        paymentPlan.Description);

                                        List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                                        await EmailSender.SendMailAsync(Htmlbody, emailSubject, emailTo, attachments);
                                    }
                                    //await SMSUtility.Send(new SMSParam()
                                    //{
                                    //    TemplateCode = "SMS_SUCCESSFUL_SOA_PAYMENT",
                                    //    Amount = paymentTransaction.Amount.ToString("#,##.00"),
                                    //    PANo = paymentTransaction.PurchaseAgreementNumber.IsSomething() ? paymentTransaction.PurchaseAgreementNumber : String.Empty,
                                    //    MobileNumber = customer.MobileNumber,
                                    //    CustomerName = customer.FirstName,
                                    //    UserId = customer.UserId,
                                    //    ReferenceNo = paymentTransaction.OrderRef
                                    //});
                                }
                            }


                        }


                    }
                    //if(CartToDelete.Count()>0)
                    //{
                    //     _CartDetailsRepository.Delete(CartToDelete);
                    //}


                }
                return View(model);
            }
            return View();
        }
        #region PAYPAL METHODS        
        public ActionResult PaypalSubmit(PaypalVM vm)
        {
            string payerId = Request.Params["PayerID"];
            string FailedAction = string.Empty;

            string orderRef = vm.Invoice;

            if (string.IsNullOrEmpty(payerId))
            {
                // ###Redirect URLS
                // These URLs will determine how the user is redirected from PayPal once they have either approved or canceled the payment.
                var baseURI = Request.Url.Scheme + "://" + Request.Url.Authority + "//Payment/{0}?";

                List<PayPal.Api.Item> itemsL = new List<PayPal.Api.Item>();


                switch (vm.PaymentFrom)
                {
                    case "BO":
                        baseURI = String.Format(baseURI, "PaypalReturn");
                        FailedAction = "PaypalFailed";
                        itemsL.Add(new PayPal.Api.Item()
                        {
                            name = vm.ItemName,
                            currency = vm.CurrCode,
                            price = vm.Amount,
                            quantity = "1"
                            //sku = "sku"

                        });
                        break;
                    case "SOA":
                        baseURI = String.Format(baseURI, "PaypalReturnSOA");
                        FailedAction = "FailedPaypalSOA";
                        String orderRefWthoutSpace = vm.Invoice.Insert(4, " ");
                        orderRef = orderRefWthoutSpace.Insert(6, " ");

                        itemsL.Add(new PayPal.Api.Item()
                        {
                            name = "Remaining Balance",
                            currency = vm.CurrCode,
                            price = vm.RemainingBalancePrev,
                            quantity = "1"
                            //sku = "sku"

                        });
                        itemsL.Add(new PayPal.Api.Item()
                        {
                            name = "Penalty",
                            currency = vm.CurrCode,
                            price = vm.Penalty,
                            quantity = "1"
                            //sku

                        });
                        break;
                }


                var guid = Convert.ToString((new Random()).Next(100000));
                var redirectUrl = baseURI + "guid=" + guid;




                //if (vm.PaymentFrom == "SOA")
                //{

                //    itemsL.Add(new PayPal.Api.Item()
                //    {
                //        name = "Remaining Balance",
                //        currency = vm.CurrCode,
                //        price = vm.RemainingBalancePrev,
                //        quantity = "1"
                //        //sku = "sku"

                //    });
                //    itemsL.Add(new PayPal.Api.Item()
                //    {
                //        name = "Penalty",
                //        currency = vm.CurrCode,
                //        price = vm.Penalty,
                //        quantity = "1"
                //        //sku = "sku"

                //    });
                //}

                var itemList = new PayPal.Api.ItemList
                {
                    items = itemsL
                };

                // Create a payment using a valid APIContext
                var createdPayment = this.CreatePayment(apiContext, redirectUrl, vm, itemList);

                // Using the `links` provided by the `createdPayment` object, we can give the user the option to redirect to PayPal to approve the payment.
                var links = createdPayment.links.GetEnumerator();
                string paypalRedirectUrl = null;
                while (links.MoveNext())
                {
                    var link = links.Current;
                    if (link.rel.ToLower().Trim().Equals("approval_url"))
                    {
                        paypalRedirectUrl = link.href;
                    }
                }
                Session.Add(guid, createdPayment.id);
                return Redirect(paypalRedirectUrl);
            }

            return RedirectToAction(FailedAction, "Payment", new { orderRef });
        }
        public PayPal.Api.Payment ExecutePayment(PayPal.Api.APIContext apiCon, string payerId, string paymentId)
        {
            var paymentExecution = new PayPal.Api.PaymentExecution()
            {
                payer_id = payerId
            };
            this.paypalpayment = new PayPal.Api.Payment()
            {
                id = paymentId
            };
            return this.paypalpayment.Execute(apiCon, paymentExecution);
        }
        public PayPal.Api.Payment CreatePayment(PayPal.Api.APIContext apiCon, string redirectUrl, PaypalVM paypalVM, PayPal.Api.ItemList itemList)
        {
            //create itemlist and add item objects to it  
            var payer = new PayPal.Api.Payer()
            {
                payment_method = paypalVM.Paymethod,

            };
            // Configure Redirect Urls here with RedirectUrls object  
            var redirUrls = new PayPal.Api.RedirectUrls()
            {
                cancel_url = redirectUrl + "&Cancel=True&Ref=" + paypalVM.Invoice,
                return_url = redirectUrl + "&Ref=" + paypalVM.Invoice,
            };
            // Adding Tax, shipping and Subtotal details  
            var details = new PayPal.Api.Details()
            {

                tax = "0.00",
                shipping = "0.00",
                subtotal = paypalVM.Amount,
            };
            //Final amount with details  
            var amount = new PayPal.Api.Amount()
            {
                currency = paypalVM.CurrCode,
                total = paypalVM.Amount,// Total must be equal to sum of tax, shipping and subtotal.  
                details = details
            };
            var transactionList = new List<PayPal.Api.Transaction>();
            // Adding description about the transaction  

            transactionList.Add(new PayPal.Api.Transaction()
            {
                description = paypalVM.PaymentFrom,
                invoice_number = paypalVM.Invoice.RemoveWhitespace(), //Generate an Invoice No  
                amount = amount,
                item_list = itemList
            });
            this.paypalpayment = new PayPal.Api.Payment()
            {
                intent = "sale",
                payer = payer,
                transactions = transactionList,
                redirect_urls = redirUrls,
                //state = 
            };
            // Create a payment using a APIContext  
            return this.paypalpayment.Create(apiCon);
        }
        public ActionResult PaypalReturnSOA()
        {
            bool IsCancel = Request.QueryString["Cancel"].IsSomething() ? Request.QueryString["Cancel"].AsBoolean() : false;
            var orderRef = Request.QueryString["Ref"].IsSomething() ? Request.QueryString["Ref"].ToString() : String.Empty;

            String orderRefWthoutSpace = orderRef.Insert(3, " ");
            string orderRefWSpace = orderRefWthoutSpace.Insert(5, " ");

            if (IsCancel)
            {
                return RedirectToAction("CancelledPaypalSOA", "Payment", new { orderRef = orderRefWSpace });
            }

            string payerId = Request.Params["PayerID"];

            if (!string.IsNullOrEmpty(payerId))
            {
                var guid = Request.Params["guid"];
                // Using the information from the redirect, setup the payment to execute.
                var paymentId = Session[guid] as string;
                var paymentExecution = new PayPal.Api.PaymentExecution() { payer_id = payerId };
                var payment = new PayPal.Api.Payment() { id = paymentId };
                // Execute the payment.
                var executedPayment = payment.Execute(apiContext, paymentExecution);

                return RedirectToAction("SuccessPaypalSOA", "Payment", new { orderRef = orderRefWSpace });
            }
            return RedirectToAction("FailedPaypalSOA", "Payment", new { orderRef = orderRefWSpace }); ;
        }
        public ActionResult PaypalReturn()
        {
            bool IsCancel = Request.QueryString["Cancel"].IsSomething() ? Request.QueryString["Cancel"].AsBoolean() : false;
            var orderRef = Request.QueryString["Ref"].IsSomething() ? Request.QueryString["Ref"].ToString() : String.Empty;

            if (IsCancel)
            {
                return RedirectToAction("PaypalCancel", "Payment", new { orderRef });
            }

            string payerId = Request.Params["PayerID"];

            if (!string.IsNullOrEmpty(payerId))
            {
                var guid = Request.Params["guid"];
                // Using the information from the redirect, setup the payment to execute.
                var paymentId = Session[guid] as string;
                var paymentExecution = new PayPal.Api.PaymentExecution() { payer_id = payerId };
                var payment = new PayPal.Api.Payment() { id = paymentId };
                // Execute the payment.
                var executedPayment = payment.Execute(apiContext, paymentExecution);

                PaypalResult res = new PaypalResult()
                {
                    RefCode = orderRef,
                    IsPaidOnline = true,
                    PayerId = payerId,
                    PaymentId = payerId
                };
                return RedirectToAction("PaypalSuccess", "Payment", res);
            }
            return RedirectToAction("PaypalFailed", "Payment", orderRef);
        }
        public async Task<ActionResult> SuccessPaypalSOA(string orderRef)
        {

            if (!WebAuthObject.IsProductionStage)
            {
                PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(orderRef);

                DataFeedHandling("0", paymentTransaction, false);

                Customer customer = _customerRepository.GetByUsername(paymentTransaction.CreatedBy);
                if (customer.IsSomething())
                {
                    //Send Email
                    //String message = String.Format("<html><body><h3>Hi {0}. <br>We have received your payment of P{1} for PA {2} on {3}. <br>Thank you!</h3></body></html>", customer.FirstName, paymentTransaction.Amount, paymentTransaction.PurchaseAgreementNumber, paymentTransaction.LastModifiedDate);

                    String emailTo = customer.EmailAddress;
                    if (emailTo.IsSomething())
                    {
                        String emailSubject = "MyForestLake Customer Portal Notification";
                        string Htmlbody = EmailSender.soaEmailBody(customer.FullName, paymentTransaction.LastModifiedDate, paymentTransaction.PurchaseAgreementNumber, paymentTransaction.OrderRef, "PHP " + paymentTransaction.Amount.ToString("#,##.00"));
                        List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                        await EmailSender.SendMailAsync(Htmlbody, emailSubject, emailTo, attachments);
                    }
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
            }
            return PartialView("Success");
        }
        public ActionResult CancelledPaypalSOA(string orderRef)
        {


            if (!WebAuthObject.IsProductionStage)
            {
                PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(orderRef);
                DataFeedHandling("1", paymentTransaction, true);
            }
            return PartialView("Cancelled");
        }
        public ActionResult FailedPaypalSOA(string orderRef)
        {

            if (!WebAuthObject.IsProductionStage)
            {
                PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(orderRef);
                DataFeedHandling("1", paymentTransaction, false);
            }
            return PartialView("Cancelled");
        }
        public async Task<ActionResult> PaypalSuccess(PaypalResult result)
        {
            BookingMessageViewModel model = new BookingMessageViewModel();
            model.IsPaidOnline = result.IsPaidOnline;

            var header = _PaymentTransactionHeaderRepository.GetById(Convert.ToInt32(result.RefCode));
            if (header != null)
            {
                header.IsPaid = true;
                var headerUpdate = _PaymentTransactionHeaderRepository.Update(header);
                if (headerUpdate.IsSuccessful)
                {
                    List<CartDetails> CartToDelete = new List<CartDetails>();
                    foreach (var item in header.PaymentTransactions.ToList())
                    {
                        if (result.IsPaidOnline)
                        {
                            var response = await CreatePMSContract(item.OrderRef);
                            if (response.IsSuccessful)
                            {
                                PaymentTransaction trans = _paymentTransactionRepository.GetByRefCode(item.OrderRef);

                                //Remove items from cart
                                User customers = _userRepository.GetByUsername(item.CreatedBy);
                                List<CartDetails> CartDetailsList = _CartDetailsRepository.GetBySiteUsername(item.ProjectCode, customers.Id).ToList();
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
                                            tempLotData.ExpirationDate = DateTime.Now.AddMinutes(-1);
                                            _tempLotTransactionRepository.Update(tempLotData);
                                        }
                                    }
                                }

                                DataFeedHandling("0", trans, false);


                                PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(item.OrderRef);

                                if (paymentTransaction.IsSomething())
                                {

                                    BookingSuccessViewModel ListPaReference = new BookingSuccessViewModel();
                                    ListPaReference.PANo = paymentTransaction.PurchaseAgreementNumber.IsSomething() ? paymentTransaction.PurchaseAgreementNumber : "-";
                                    ListPaReference.RefNo = paymentTransaction.OrderRef;
                                    model.BookingList.Add(ListPaReference);

                                    Customer customer = _customerRepository.GetByUsername(paymentTransaction.CreatedBy);

                                    if (customer.IsSomething())
                                    {
                                        //Send Email
                                        //String message = String.Format("<html><body><h3>Hi {0}. <br>We have received your payment of P{1} for PA {2} on {3}. <br>Thank you!</h3></body></html>", customer.FirstName, paymentTransaction.Amount, paymentTransaction.PurchaseAgreementNumber, paymentTransaction.LastModifiedDate);

                                        //String emailTo = customer.EmailAddress;


                                        String paymentPlanURL = String.Format("api/Reference/GetProjectPaymentPlansForOnline?projectCode={0}", paymentTransaction.TempLotBooking.ProjectCode);

                                        List<PMSPaymentPlanModel> paymentPlans = await APIHandler.GetPMSList<PMSPaymentPlanModel>(paymentPlanURL);

                                        PMSPaymentPlanModel paymentPlan = new PMSPaymentPlanModel();

                                        if (paymentPlans.IsSomething() && paymentPlans.Any())
                                        {
                                            paymentPlan = paymentPlans.Find(x => x.PaymentPlan.Id == paymentTransaction.TempLotBooking.PaymentPlanId);
                                        }

                                        String emailTo = customer.EmailAddress;
                                        if (emailTo.IsSomething())
                                        {
                                            String emailSubject = "MyForestLake Customer Portal Notification";
                                            string Htmlbody = EmailSender.LotPurchaseEmailBody(customer.FullName, paymentTransaction.LastModifiedDate, paymentTransaction.PurchaseAgreementNumber,
                                            paymentTransaction.OrderRef, "PHP " + paymentTransaction.Amount.ToString("#,##.00"),
                                            paymentPlan.Description);

                                            List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                                            await EmailSender.SendMailAsync(Htmlbody, emailSubject, emailTo, attachments);
                                        }
                                        //await SMSUtility.Send(new SMSParam()
                                        //{
                                        //    TemplateCode = "SMS_SUCCESSFUL_SOA_PAYMENT",
                                        //    Amount = paymentTransaction.Amount.ToString("#,##.00"),
                                        //    PANo = paymentTransaction.PurchaseAgreementNumber.IsSomething() ? paymentTransaction.PurchaseAgreementNumber : String.Empty,
                                        //    MobileNumber = customer.MobileNumber,
                                        //    CustomerName = customer.FirstName,
                                        //    UserId = customer.UserId,
                                        //    ReferenceNo = paymentTransaction.OrderRef
                                        //});
                                    }
                                }

                            }
                        }
                    }

                    //if(CartToDelete.Count()>0)
                    //{
                    //     _CartDetailsRepository.Delete(CartToDelete);
                    //}


                }
                return PartialView("BookingSuccess", model);
            }

            return View();
        }
        public ActionResult PaypalCancel(string orderRef)
        {
            if (!WebAuthObject.IsProductionStage)
            {


                var header = _PaymentTransactionHeaderRepository.GetById(Convert.ToInt16(orderRef));
                if (header != null)
                {
                    List<PaymentTransaction> paymentTrans = new List<PaymentTransaction>();
                    foreach (var item in header.PaymentTransactions)
                    {
                        item.Status = "1";
                        paymentTrans.Add(item);
                    }
                    DataFeedHandlingMultiple(paymentTrans, true);
                }
            }

            return PartialView("BookingCancelled");

        }
        public ActionResult PaypalFailed(string orderRef)
        {
            if (!WebAuthObject.IsProductionStage)
            {

                var header = _PaymentTransactionHeaderRepository.GetById(Convert.ToInt16(orderRef));
                if (header != null)
                {
                    List<PaymentTransaction> paymentTrans = new List<PaymentTransaction>();
                    foreach (var item in header.PaymentTransactions)
                    {
                        item.Status = "1";
                        paymentTrans.Add(item);
                    }
                    DataFeedHandlingMultiple(paymentTrans, true);
                }
            }

            return View("BookingFailed");
        }
        #endregion
        public ActionResult BookingCancelled()
        {
            if (!WebAuthObject.IsProductionStage)
            {
                var orderRef = Request.QueryString["Ref"].IsSomething() ? Request.QueryString["Ref"].ToString() : String.Empty;


                var header = _PaymentTransactionHeaderRepository.GetById(Convert.ToInt16(orderRef));
                if (header != null)
                {
                    List<PaymentTransaction> paymentTrans = new List<PaymentTransaction>();
                    foreach (var item in header.PaymentTransactions)
                    {
                        item.Status = "1";
                        paymentTrans.Add(item);
                    }
                    DataFeedHandlingMultiple(paymentTrans, true);
                }
            }

            return View();
        }

        public ActionResult BookingFailed()
        {
            if (!WebAuthObject.IsProductionStage)
            {
                var orderRef = Request.QueryString["Ref"].IsSomething() ? Request.QueryString["Ref"].ToString() : String.Empty;


                var header = _PaymentTransactionHeaderRepository.GetById(Convert.ToInt16(orderRef));
                if (header != null)
                {
                    List<PaymentTransaction> paymentTrans = new List<PaymentTransaction>();
                    foreach (var item in header.PaymentTransactions)
                    {
                        item.Status = "1";
                        paymentTrans.Add(item);
                    }
                    DataFeedHandlingMultiple(paymentTrans, true);
                }
            }

            return View();
        }
        //public ActionResult BookingFailed()
        //{
        //    if (!WebAuthObject.IsProductionStage)
        //    {
        //        var orderRef = Request.QueryString["Ref"].IsSomething() ? Request.QueryString["Ref"].ToString() : String.Empty;
        //        PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(orderRef);
        //        DataFeedHandling("1", paymentTransaction, false);
        //    }

        //    return View();
        //}
        public async Task<ActionResult> IntermentAppointmentSuccess()
        {
            var orderRef = Request.QueryString["Ref"].IsSomething() ? Request.QueryString["Ref"].ToString() : String.Empty;

            IntermentAppointment model = _intermentAppointmentRepository.GetAppointmentByRefCode(orderRef);

            if (model.IsSomething())
            {
                model.Status = _referenceRepository.GetByReferenceCode("INTERMENT_STATUS_DONE");
                _intermentAppointmentRepository.Update(model);

                PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(orderRef);
                if (paymentTransaction.IsSomething())
                {
                    paymentTransaction.Status = "0";
                    _paymentTransactionRepository.Update(paymentTransaction);
                };

                Customer customer = _customerRepository.GetByUserId(model.UserId);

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
                String message = String.Format("<html><b>Hi {0}</b> <br/><br/> Your interment appointment was successfuly scheduled. <br/><br/> Kindly print the attached file and bring it on the said appointment date. </html>", String.Format("{0}, {1} {2}", customer.LastName, customer.FirstName, customer.MiddleName));

                EmailParam emailParam = new EmailParam()
                {
                    EmailTo = customer.EmailAddress,
                    EmailFrom = emailFrom,
                    IsHtml = true,
                    Message = message,
                    Subject = "Interment Appointment",
                    Attachments = new List<EmailAttachmentViewModel>()
                };

                EmailAttachmentViewModel attachment = new EmailAttachmentViewModel();

                using (MemoryStream casketStream = new MemoryStream(), detailStream = new MemoryStream())
                {
                    String casketForm = SetCasketForm(model);
                    String intermentDetailForm = SetAppointmentDetailForm(model);

                    SetPDFAsEmailAttachment(casketForm, "Casket Measurement Form.pdf", casketStream, out attachment);

                    emailParam.Attachments.Add(attachment);

                    SetPDFAsEmailAttachment(intermentDetailForm, "Interment Appointment Details.pdf", detailStream, out attachment);

                    emailParam.Attachments.Add(attachment);

                    await EmailUtility.SendEmailAsync(emailConfig, emailParam);

                }

                #endregion

                ViewBag.RefNo = model.ReferenceNo;
                ViewBag.IntermentDate = model.DateOfInterment.ToString("MMMM dd, yyyy");
            }

            return View();
        }
        public ActionResult IntermentAppointmentFailed()
        {
            return View();
        }
        public ActionResult IntermentAppointmentCancelled()
        {
            return View();
        }
        #endregion

        #region Forms Generation



        public BAFResponse SetCustomerInfoBAF(TempLotBooking tempLotBooking, String paNo, Decimal lotPrice, ProspectInfo prospectInfo)
        {

            String htmlResult = String.Empty;
            BAFResponse formResult = new BAFResponse();
            Customer customer = new Customer();

            //If has no temp lot booking customer
            if (tempLotBooking.Customer.IsNothing())
            {
                customer = _customerRepository.GetById(WebAuthObject.AuthenticatedUser.UI);
            }
            else
            {
                customer = tempLotBooking.Customer;
            }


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

        public async Task<string> SetPurchaseAgreementsForm(TempLotBooking tempLotBooking, String paNo, String paymentTerm, ProspectInfo prospectInfo)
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

            //Get Location
            String projectLocationURL = String.Format("api/Reference/GetProjectBy?code={0}", tempLotBooking.ProjectCode);
            ProjectViewModel projectLocation = await APIHandler.GetPMSItem<ProjectViewModel>(projectLocationURL);

            PurchaseAgreementsFormViewModel model = new PurchaseAgreementsFormViewModel()
            {
                PANo = paNo,
                ContractDate = DateTime.Now.ToString("MMMM dd, yyyy"),
                Customer = String.Format("{0}, {1} {2}", customer.LastName, customer.FirstName, customer.MiddleName),
                Location = "FORESTLAKE " + projectLocation.TownOrCity.ToUpper(),
                Area = prospectInfo.Area,
                TypeClass = prospectInfo.TypeClass,
                SectorBlock = prospectInfo.SectorBlock,
                LotNo = prospectInfo.LotNo,
                LotListPrice = tempLotBooking.LotListPrice,
                Vat = tempLotBooking.VATTwo != 0 ? tempLotBooking.VATTwo : tempLotBooking.VATOne,
                MCF = tempLotBooking.MCFReservedTwo != 0 ? tempLotBooking.MCFReservedTwo : tempLotBooking.MCFReserved,
                Total = tempLotBooking.TotalPriceAmount - tempLotBooking.DiscountOne - tempLotBooking.InventoryDiscount,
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

            var parkOfficerName = "";

            if (ParkOfficer.IsSomething())
            {
                parkOfficerName = ParkOfficer.Name;
            }

            //String downPaymentVal = paymentTermDetails.Count == 1 ? "SPOT CASH" : downPayment.ToString("#,##.00");
            PaymentTransaction paymentTrans = _paymentTransactionRepository.GetByTempLotBookingId(tempLotBooking.Id);
            Decimal downPayment = fdpPTD.IsSomething() ? fdpPTD.Amount : 0;
            String downPaymentVal = "";
            int mapCount = 0;
            int fdpCount = 0;
            String paymentPlanIdKey = tempLotBooking.PaymentPlanId + "_" + tempLotBooking.PaymentPlanKey;
            decimal llpVatPrice = model.LotListPrice + model.Vat;
            decimal purchasePrice = Decimal.Round(llpVatPrice);

            // If Request
            if (!prospectInfo.IsRequest)
            {
                downPaymentVal = paymentTrans.Amount.ToString("#,##.00");
                decimal requestBalance = (tempLotBooking.TotalPriceAmount - tempLotBooking.DiscountOne - tempLotBooking.InventoryDiscount) - Convert.ToDecimal(paymentTrans.Amount);
                model.Balance = requestBalance.ToString("#,##.00");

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
            }
            else
            {
                //Change Contract Date
                model.ContractDate = tempLotBooking.CreatedDate.ToString("MMMM dd, yyyy");
                model.Day = tempLotBooking.CreatedDate.Day.DisplayWithSuffix();
                model.MonthYear = String.Concat(tempLotBooking.CreatedDate.AddMonths(1).ToString("MMMM"), " ", tempLotBooking.CreatedDate.Year);

                String invoiceURL = String.Format("api/Reference/GetInvoiceHeaderBySourceAndSite?PANo={0}&ProjectCode={1}", paNo, tempLotBooking.ProjectCode);
                List<InvoiceHeaderViewModel> invoiceHeader = await APIHandler.GetPMSList<InvoiceHeaderViewModel>(invoiceURL);
                List<InvoiceHeaderViewModel> invoiceHeaderList = invoiceHeader;


                String paymentPlanURL = String.Format("api/Reference/GetPaymentPlanDetailsBy?paymentPlan={0}&projectCode={1}", paymentPlanIdKey, tempLotBooking.ProjectCode);
                List<PaymentPlanViewModel> paymentPlan = await APIHandler.GetPMSList<PaymentPlanViewModel>(paymentPlanURL);
                List<PaymentPlanViewModel> paymentPlanList = paymentPlan;

                foreach (var item in paymentPlanList)
                {
                    if (item.TransactionTypeCode == "MAP")
                    {
                        model.Interest = String.Concat(item.InterestRate.ToString("N0"), "%");
                    }
                }

                foreach (var item in invoiceHeaderList.OrderByDescending(t => t.DueDate))
                {
                    decimal mapValue = item.TransactionTypeCode == "MAP" && item.InvoiceDetail.Amount != 0 ? item.InvoiceDetail.Amount : 0;
                    decimal cashValue = item.TransactionTypeCode == "CSH" && item.InvoiceDetail.Amount != 0 ? item.InvoiceDetail.Amount : mapValue;

                    if (item.TransactionTypeCode == "FDP" || item.TransactionTypeCode == "SDP" || item.TransactionTypeCode == "CSH")
                    {
                        downPaymentVal = item.InvoiceDetail.Amount.ToString("#,##.00");
                        fdpCount++;
                    }
                    if (item.TransactionTypeCode == "MAP" || item.TransactionTypeCode == "CSH")
                    {
                        model.Map = item.InvoiceDetail.Amount.ToString("#,##.00");
                        mapCount++;
                    }
                }
                if (downPaymentVal == "")
                {
                    downPaymentVal = paymentTrans.Amount.ToString("#,##.00");
                }
                decimal requestBalance = (tempLotBooking.TotalPriceAmount - tempLotBooking.DiscountOne - tempLotBooking.InventoryDiscount) - Convert.ToDecimal(downPaymentVal);
                model.Balance = requestBalance.ToString("#,##.00");
            }

            String logoURL = String.Concat(System.AppDomain.CurrentDomain.BaseDirectory, "/Content/Images/logo.png");
            String minilogoURL = String.Concat(System.AppDomain.CurrentDomain.BaseDirectory, "/Content/Images/mini-logo-transparent.png");
            String contentURL = String.Concat(System.AppDomain.CurrentDomain.BaseDirectory, "/Content/Images/logo-white.png");
            if (Server.IsSomething())
            {
                contentURL = Server.MapPath("~/Content/Images/logo-white.png");
            }

            String bodyPadding = "";
            String backgroundLogoPosition = "";
            if (tempLotBooking.ProjectCode == "BAC" || tempLotBooking.ProjectCode == "MNG")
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

            if (tempLotBooking.ProjectCode == "BAC" || tempLotBooking.ProjectCode == "MNG")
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



            //Old Format of PAIR
            //StringBuilder htmlString = new StringBuilder(" <html>");
            //htmlString.Append("<body style='padding: 5rem; width: 1366px; font-size: 23px; font-family: Calibri;'>");
            //htmlString.Append($"<div style='float: left; width: 100%; margin-bottom:30px;'><div style='float: left; width: 30%'><span>&nbsp</span></div><div style='float: left; width: 40%'><center><img src='{ logoURL }' width='200'/><h2 style='margin:0'>PURCHASE AGREEMENT</h1></center></div><div style='float: left; width: 30%;'><div style='float: left; width: 100%'><div style='float: left; width: 30%'><label>NO</label></div><div style='float: left; width: 70%'><label style='margin-left:10px;'>{model.PANo}</label><hr style='border-top: 1px solid black;width: 100%; margin: 0;'></div></div><div style='float: left; width: 100%'><div style='float: left; width: 30%'><label>REFERENCES:</label></div><div style='float: left; width: 70%'><label>&nbsp</label></div></div><div style='float: left; width: 100%'><div style='float: left; width: 30%'><label>OR NO.</label></div><div style='float: left; width: 70%'><label>&nbsp</label><hr style='border-top: 1px solid black;width: 100%; margin: 0;'></div></div><div style='float: left; width: 100%'><div style='float: left; width: 30%'><label>DATE</label></div><div style='float: left; width: 70%'><label style='margin-left:10px;'>{model.ContractDate}</label><hr style='border-top: 1px solid black;width: 100%; margin: 0;'></div></div><div style='float: left; width: 100%'><div style='float: left; width: 30%'><label>S.C.</label></div><div style='float: left; width: 70%'><label style='margin-left:10px;'>{model.AgentName}</label><hr style='border-top: 1px solid black;width: 100%; margin: 0;'></div></div><div style='float: left; width: 100%'><div style='float: left; width: 30%'><label>AGENCY</label></div><div style='float: left; width: 70%'><label>&nbsp</label><hr style='border-top: 1px solid black;width: 100%; margin: 0;'></div></div></div></div>");
            //htmlString.Append($"<div style='float: left; width: 100%; margin-bottom: 20px; word-spacing: 8px;'><div style='float: left; width: 100%'><div style='float: left;'><label>THIS AGREEMENT made on</label> </div><div style='float: left;'><label style='margin-left: 10px;'>{model.ContractDate}</label><hr style='width: 479px; border-top: 1px solid black; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float: left;'><label>between <strong>FOREST LAKE DEVELOPMENT, INC.</strong> as </label> </div></div><div style='float: left; width: 100%'><div style='float: left;'><label>SELLER and</label> </div><div style='float: left;'><label style='margin-left:10px'>{model.Customer}</label><hr style='width: 870px; border-top: 1px solid black; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float: left;'><label>as PURCHASER.</label> </div></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 30px;'></div>");
            //htmlString.Append($"<div style='float: left; width: 100%; margin-bottom: 20px; word-spacing: 14.7px;'><div style='letter-spacing: 10px; margin-bottom: 10px;'><center><label>WITNESSETH:</label></center></div><div style='float: left; width: 3%;'><label>1.</label></div><div style='float: left; width: 97%;'><div style='float: left; width: 100%;'><label>That PURCHASER agrees to purchase and SELLER agrees to sell to PURCHASER, for interment purposes only, the</label></div><div style='float: left;'><label>following described property located at</label></div><div style='float: left;'><label style='margin-left:10px;'>{model.Location}</label><hr style='width: 600px; border-top: 1px solid black; margin:0; margin-left: 5px; margin-right: 5px;'></div><div style='float: left;'><label>(the “Park”):</label> </div></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 30px;'></div>");
            //htmlString.Append($"<div style='float: left; width: 100%;'><center><label style='margin-left:80px; margin-right:80px;'>{model.TypeClass}</label> <label style:'margin-right:40px;'>{model.Area}</label> <label style='margin-left:40px;'>{model.SectorBlock}</label> <label style='margin-left:80px; margin-right:80px;'>{model.LotNo}</label></center></div>");
            //htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 30px;'></div>");
            //htmlString.Append("<div style='float: left; width: 100%;'><label>That the consideration for the above shall be as follows:</label></div>");
            //htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 30px;'></div>");
            //htmlString.Append($"<div style='float: left; width: 100%;'><center><label style='margin-left:80px; margin-right:80px;'>LLP &nbsp ₱{model.LotListPrice.ToString("#,##.00")}</label> <label style:'margin-right:40px;'>VAT &nbsp {model.Vat.ToString("#,##.00")}</label> <label style='margin-left:40px;'>MCF &nbsp {model.MCF.ToString("#,##.00")}</label> <label style='margin-left:80px; margin-right:80px;'>NCP &nbsp {model.Total.ToString("#,##.00")}</label></center></div>");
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
            //htmlString.Append("<div style='float: left; width: 100%; word-spacing: 8px; margin-left: 40px;' align='justify'><div style='float: left; width: 12%;'><label>Home Address:</label></div><div style='float: left; width: 85%;'><label>&nbsp</label><hr style='border-top: 1px solid black; margin:0;'></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 50px;'></div>");
            //htmlString.Append("<div style='float: left; width: 100%; word-spacing: 8px; margin-left: 40px;' align='justify'><div style='float: left; width: 12%;'><label>Office Address:</label></div><div style='float: left; width: 85%;'><label>&nbsp</label><hr style='border-top: 1px solid black; margin:0;'></div></div>");
            //htmlString.Append("<div style='float: left; width: 100%; margin-bottom: 50px;'></div>");
            //htmlString.Append($"<div style='float: left; width: 100%; word-spacing: 8px; margin-left: 40px;' align='justify'> <div style='float: left; width: 40%;'> <label>SIGNED BY:</label> <hr style='border-top: 1px solid black; margin:0; margin-top: 50px;'> <strong>PURCHASER/AUTHORIZED REPRESENTATIVE</strong> </div> <div style='float: left; width: 20%;'> <label>&nbsp</label> </div> <div style='float: left; width: 40%;'> <label>ACCEPTED BY:</label> <center style='margin-top: 10px'><label style='font-size: 30px;'>{parkOfficerName}</label></center> <hr style='border-top: 1px solid black; margin:0; margin-top: 10px;'> <center><strong>PARK MANAGER</strong></center> </div></div>");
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

        private String SetCasketForm(IntermentAppointment model)
        {

            String contentURL = String.Concat(System.AppDomain.CurrentDomain.BaseDirectory, "/Content/Images/logo-white.png");
            if (Server.IsSomething())
            {
                contentURL = Server.MapPath("~/Content/Images/logo-white.png");
            }

            StringBuilder htmlString = new StringBuilder(" <html>");
            htmlString.Append("<body style='padding: 50px; width: 1366px; font-size: 25px; font-family: Calibri;'>");
            htmlString.Append("<center><strong>CASKET MEASUREMENT FORM</strong></center>");
            htmlString.Append($"<div> <div style='float: left; width:80%;margin-bottom: 20px;'> <img src='{ contentURL }' style='width:200px;' /> <!--<h1 style='margin: 0;'>ForestLake</h1>--> </div> <div style='float: right; width:20%;margin-bottom: 20px;'> <label>Date:</label><label> { String.Format("{0} {1}", model.DateOfAppointment.ToString("MM/dd/yyyy"), model.TimeOfAppointment) } <hr style='margin-bottom: 9px;'></label> </div> </div>");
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
            String path = HttpContext.Request.Url.GetLeftPart(UriPartial.Authority);

            StringBuilder htmlString = new StringBuilder(" <html>");

            htmlString.Append("<body style='padding: 50px; width: 1366px; font-size: 25px; font-family: Calibri;'>");
            htmlString.Append($"<div style='float: left; width:100%;'><img src='{ String.Format("{0}/Content/Images/logo.png", path) }' style='width:200px;' /></div>");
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
            htmlString.Append($"<div style='float: left; width: 100%'><div style='background-image:url({ String.Format("{0}/Content/Images/MarbleWhite.jpg", path) }); height: 250px; width: 500px; margin-left: auto; margin-right: auto; padding: 25px; font-size: 40px;'><img src='{ String.Format("{0}/Content/Images/{1}.png", path, model.MarbleCharacter) }' style='position: absolute; width: 50px;'><center><label style='font-family: Edwardian Script ITC;'>{ (model.EpitaphText == "IN_LOVING_MEMORY" ? "In loving Memory" : "Forever in our Hearts") }</label><br><label style='font-family: Calibri;'>{ model.NameOfDeceased }</label><br><label style='font-family: Calibri; font-size: 25px;'> { String.Format("{0} - {1}", model.DateOfBirth.ToString("MM/dd/yyyy"), model.DateOfDeath.ToString("MM/dd/yyyy")) } </label><br><label style='font-family: Edwardian Script ITC;'>{ model.MarbleMessage }</label></center></div></div>");
            htmlString.Append($"<div style='float: left; width:100%;'><hr style='border-bottom: 2px solid black;'></div>");
            htmlString.Append($"<div style='float: left; width:100%; margin-bottom: 20px;'><strong>Funeral Home Details</strong></div><div style='float: left; width: 100%'><div style='float: left; width: 10%; margin-bottom: 10px;'><strong>Name:</strong></div><div style='float: left; width: 40%; margin-bottom: 10px;'><label>{ model.FuneralHomeName }</label></div><div style='float: left; width: 10%; margin-bottom: 10px;'><strong>Contact No:</strong></div><div style='float: left; width: 40%; margin-bottom: 10px;'><label>{model.FuneralContactNo}</label></div></div><div style='float: left; width: 100%; margin-bottom: 20px;'><div style='float: left; width: 10%; margin-bottom: 10px;'><strong>Address:</strong></div><div style='float: left; width: 90%; margin-bottom: 10px;'><label>{ model.FuneralHomeAddress }</label></div></div>");

            htmlString.Append("</body>");
            htmlString.Append("</html> ");

            return htmlString.ToString();
        }

        #endregion

        #region Methods

        //PROD DATA FEED HANDLING
        public async Task<ActionResult> PaymentDataFeedHandler()
        {
            try
            {
                var successCode = String.Empty;
                var payRef = String.Empty;
                var reference = String.Empty;
                var src = String.Empty;

                if (Request.Form["successcode"].IsSomething())
                {
                    successCode = Request.Form["successcode"].ToString();
                }

                if (Request.Form["PayRef"].IsSomething())
                {
                    payRef = Request.Form["PayRef"].ToString();
                }

                if (Request.Form["Ref"].IsSomething())
                {
                    reference = Request.Form["Ref"].ToString();
                }

                if (Request.Form["src"].IsSomething())
                {
                    src = Request.Form["src"].ToString();
                }

                Response.Write("OK");



                PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(reference);

                if (successCode.Equals("0")) //successful
                {
                    if (paymentTransaction.IsSomething())
                    {
                        paymentTransaction.PaymentRef = payRef;

                        if (paymentTransaction.PaymentFrom.Code == "PAYMENT_FROM_SOA")
                        {
                            Customer customer = _customerRepository.GetByUsername(paymentTransaction.CreatedBy);

                            DataFeedHandling(successCode, paymentTransaction, false);

                            if (customer.IsSomething() && customer.MobileNumber.IsSomething())
                            {
                                await SMSUtility.Send(new SMSParam()
                                {
                                    TemplateCode = "SMS_SUCCESSFUL_SOA_PAYMENT",
                                    Amount = paymentTransaction.Amount.ToString("#,##.00"),
                                    PANo = paymentTransaction.PurchaseAgreementNumber.IsSomething() ? paymentTransaction.PurchaseAgreementNumber : String.Empty,
                                    MobileNumber = customer.MobileNumber,
                                    CustomerName = customer.FirstName,
                                    UserId = customer.UserId
                                });
                            }
                        }
                        else if (paymentTransaction.PaymentFrom.Code == "PAYMENT_FROM_LOT_BOOKING")
                        {
                            await CreatePMSContract(reference);
                            DataFeedHandling(successCode, paymentTransaction, false);
                        }
                    }
                }
                else
                {
                    if (paymentTransaction.IsSomething())
                    {
                        paymentTransaction.PaymentRef = payRef;
                        DataFeedHandling(successCode, paymentTransaction, src == "2053" || src == "2047" ? true : false);
                    }
                }


            }
            catch (Exception ex)
            {

                LogUtility.WriteLog(LogUtility.Types.Exception, "Data Feed Handler", ex.Message);
            }

            return View();
        }
        public async Task<ProspectInfo> GetProspectInfo(TempLotBooking tempLotBooking)
        {
            ProspectInfo result = new ProspectInfo();

            var customer = tempLotBooking.Customer;
            //If has no temp lot booking customer
            if (customer.IsNothing())
            {
                customer = _customerRepository.GetById(WebAuthObject.AuthenticatedUser.UI);
            }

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
        private void DataFeedHandlingMultiple(List<PaymentTransaction> paymentTransaction, bool isCancelled)
        {
            if (isCancelled)
            {
                _paymentTransactionRepository.Delete(paymentTransaction);
            }
        }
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
        private void DragonpayDataFeedHandling(PaymentTransaction paymentTransaction)
        {

            string status = Request.Params["status"];
            string dragonpayRefNo = Request.Params["refno"];
            string param1 = Request.Params["param1"];
            string email = Request.Params["email"];

            paymentTransaction.Status = status;
            paymentTransaction.PaymentRef = dragonpayRefNo;
            paymentTransaction.Email = email;

            if (param1 == "LB")
            {
                paymentTransaction.Description = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_LOT_BOOKING").Name;
            }
            else if (param1 == "SOA")
            {
                paymentTransaction.Description = _referenceRepository.GetByReferenceCode("PAYMENT_FROM_SOA").Name;
            }

            if (status == "S" || status == "P")
            {
                _paymentTransactionRepository.Update(paymentTransaction);
            }
            else
            {
                List<PaymentTransaction> paymentTransactions = new List<PaymentTransaction>();
                paymentTransactions.Add(paymentTransaction);
                _paymentTransactionRepository.Delete(paymentTransactions);
            }
        }

        public async Task<MessageResponse> CreatePMSContract(String refNo)
        {
            MessageResponse result = new MessageResponse();
            try
            {
                TempLotBooking tempLotBooking = _tempLotBookingRepository.GetByReferenceCode(refNo);

                //Check if customer is not null or empty
                bool IsNotNullOrEmptyCustomer = true;

                //Check if lot is available
                bool IsLotAvailable = true;

                //Check if lot has contract
                bool HasExistingContract = false;

                if (String.IsNullOrEmpty(tempLotBooking.Customer.CivilStatusIdKey))
                {
                    IsNotNullOrEmptyCustomer = false;
                    result.NoCivilStatus = true;
                }
                if (String.IsNullOrEmpty(tempLotBooking.Customer.NationalityIdKey))
                {
                    IsNotNullOrEmptyCustomer = false;
                    result.NoNationality = true;
                }
                if (String.IsNullOrEmpty(tempLotBooking.Customer.Gender))
                {
                    IsNotNullOrEmptyCustomer = false;
                    result.NoGender = true;
                }
                if (String.IsNullOrEmpty(tempLotBooking.Customer.ProvinceIdKey))
                {
                    IsNotNullOrEmptyCustomer = false;
                    result.NoProvince = true;
                }
                if (String.IsNullOrEmpty(tempLotBooking.Customer.TownCityIdKey))
                {
                    IsNotNullOrEmptyCustomer = false;
                    result.NoCity = true;
                }
                if (String.IsNullOrEmpty(tempLotBooking.Customer.BarangayIdKey))
                {
                    IsNotNullOrEmptyCustomer = false;
                    result.NoBarangay = true;
                }
                if (String.IsNullOrEmpty(tempLotBooking.Customer.PostalAddressTypeIdKey))
                {
                    IsNotNullOrEmptyCustomer = false;
                    result.NoPostalAddress = true;
                }

                if (String.IsNullOrEmpty(tempLotBooking.Customer.PlaceOfBirth))
                {
                    IsNotNullOrEmptyCustomer = false;
                    result.NoPlaceOfBirth = true;
                }


                LotViewModel selectedLot = await APIHandler.GetPMSItem<LotViewModel>("api/Reference/GetLot?id=" + tempLotBooking.LotId + "_" + tempLotBooking.LotKey + "&projectCode=" + tempLotBooking.ProjectCode);

                if (selectedLot.LotStatusName == "Available")
                {
                    MessageResponse checkIfHasExistingContract = await APIHandler.GetPMSItem<MessageResponse>("api/Reference/CheckLot?LotIdKey=" + tempLotBooking.LotId + "_" + tempLotBooking.LotKey + "&ProjectCode=" + tempLotBooking.ProjectCode);
                    
                    if (checkIfHasExistingContract.IsExist)
                    {
                        HasExistingContract = true;
                        LogUtility.WriteLog(LogUtility.Types.Activity, "Customer Portal Lot Booking Failed", "The lot with ID: " + tempLotBooking.LotId + " and CompositeKey: " + tempLotBooking.LotKey + " has been detected to have an active contract on " + DateTime.Now + ".");
                    }
                    else
                    {
                        String updateLotStatusURL = "api/Reference/UpdateLotStatusOnline";

                        UpdateLotStatusModel updateLot = new UpdateLotStatusModel()
                        {
                            Id = tempLotBooking.LotId,
                            Key = tempLotBooking.LotKey,
                            StatusCode = "LOT_STATUS_B",
                            LastModifiedBy = "CUSTOMER_PORTAL_BOOKING",
                            ProjectCode = tempLotBooking.ProjectCode
                        };

                        updateLot = await APIHandler.PostToPMS<UpdateLotStatusModel>(updateLotStatusURL, updateLot);

                        if (updateLot.IsSuccess)
                        {
                            LogUtility.WriteLog(LogUtility.Types.Activity, "Customer Portal Lot Booking Success", "The lot with ID: " + tempLotBooking.LotId + " and CompositeKey: " + tempLotBooking.LotKey + " has been booked on " + DateTime.Now + ".");
                        }
                        else
                        {
                            IsLotAvailable = false;
                            result.Messages.Add("This lot is not available on PSCloud. Please contact your system administrator");
                            LogUtility.WriteLog(LogUtility.Types.Activity, "Customer Portal Lot Booking Failed", "The lot with ID: " + tempLotBooking.Id + " and CompositeKey: " + tempLotBooking.LotKey + " has been failed to be booked on " + DateTime.Now + " due to the availability of the lot.");
                        }
                    }
                }

                if (tempLotBooking.IsSomething() && IsNotNullOrEmptyCustomer && IsLotAvailable && !HasExistingContract)
                {
                    LotBookingParam model = new LotBookingParam();
                    model.ProjectCode = tempLotBooking.ProjectCode;

                    String userProjectCodes = CheckUserProjectCodes.GenerateProjectCodes(tempLotBooking.Customer.User.ProjectCodes, model.ProjectCode);
                    tempLotBooking.Customer.User.ProjectCodes = userProjectCodes;
                    _userRepository.Update(tempLotBooking.Customer.User);

                    //String getProspectByEmailURL = String.Format("api/Reference/GetProspectByEmail?email={0}&paNo={1}&projectCode={2}", tempLotBooking.Customer.EmailAddress, String.Empty, model.ProjectCode);
                    String getProspectByEmailURL = String.Format("api/Reference/GetProspectByName?email={0}&paNo={1}&projectCode={2}&firstName={3}&lastName={4}&birthdate={5}&mobileNo={6}", String.Empty, String.Empty, tempLotBooking.ProjectCode, tempLotBooking.Customer.FirstName, tempLotBooking.Customer.LastName, tempLotBooking.Customer.Birthdate, tempLotBooking.Customer.MobileNumber);
                    String seriesURL = String.Format("api/Reference/GetPANoSeries?projectCode={0}&lotId={1}", model.ProjectCode, String.Format("{0}_{1}", tempLotBooking.LotId, tempLotBooking.LotKey));
                    String getProspectSeriesURL = String.Format("api/Reference/GetProspectSeries?projectCode={0}", model.ProjectCode);
                    String bookingURL = String.Format("api/Reference/BookLotOnline");


                    String paSeries = await APIHandler.GetPMSItem<String>(seriesURL);
                    String checkExistinPANo = String.Format("api/Reference/CheckIfPaExists?paNo={0}&projectCode={1}", paSeries, model.ProjectCode);
                    String existingPA = await APIHandler.GetPMSItem<String>(checkExistinPANo);

                    if (paSeries.IsSomething() && existingPA.IsNothing())
                    {
                        ExistingCustomerViewModel prospectData = await APIHandler.GetPMSItem<ExistingCustomerViewModel>(getProspectByEmailURL);
                        model.IsBuyerExisting = true;

                        if (prospectData.IsNothing())
                        {
                            String prospectCode = await APIHandler.GetPMSItem<String>(getProspectSeriesURL);
                            var prospectModel = new PMSProspectModel(tempLotBooking.Customer);
                            prospectModel.ProspectId = prospectCode;
                            prospectModel.Id = Guid.NewGuid();
                            prospectModel.CompositeKey = DateTime.Today.ToString("yyyyMMdd");

                            var otherInfoModel = new PMSOtherInfoModel(tempLotBooking.Customer);
                            otherInfoModel.ProspectId = prospectModel.Id;
                            otherInfoModel.ProspectKey = prospectModel.CompositeKey;

                            model.IsBuyerExisting = false;
                            model.Prospect = prospectModel;
                            model.Beneficiary = otherInfoModel;

                            tempLotBooking.ProspectId = prospectModel.Id;
                            tempLotBooking.ProspectKey = prospectModel.CompositeKey;

                        }
                        else
                        {
                            tempLotBooking.ProspectId = prospectData.Id;
                            tempLotBooking.ProspectKey = prospectData.Key;
                        }


                        var urls = WebAuthObject.PSCLocalApi;

                        model.IsFromCustomerPortal = true;
                        model.ContractEntry = new PMSContractModel(tempLotBooking);
                        model.ContractEntry.CreatedBy = "customer_portal";
                        model.PaymentTermDetails = tempLotBooking.BookingPaymentTermDetails.Select(t => new PMSPaymentTermDetail(t)).ToList();
                        model.BillingDetails = tempLotBooking.BookingInvoices.Select(t => new PMSBillingDetail(t)).ToList();
                        model.ContractEntry.PurchaseAgreementNumber = paSeries;



                        PMSMessageResponse pmsResponse = await APIHandler.PostToPMS<PMSMessageResponse>(bookingURL, model);

                        result.IsSuccessful = pmsResponse.IsSuccess;
                        result.Code = paSeries;

                        if (pmsResponse.IsSomething() && pmsResponse.IsSuccess)
                        {
                            PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(refNo);
                            if (paymentTransaction.IsSomething())
                            {
                                TempLotBooking TempLotBooking = _tempLotBookingRepository.GetByReferenceCode(refNo);
                                TempLotBooking.ExpirationDate = DateTime.Now.AddMinutes(-1);
                                _tempLotBookingRepository.Update(TempLotBooking);

                                TempLotTransaction TempLotTransaction = _tempLotTransactionRepository.GetTempTransactionByTempLotBookingId(TempLotBooking.Id);
                                TempLotTransaction.ExpirationDate = DateTime.Now.AddMinutes(-1);
                                _tempLotTransactionRepository.Update(TempLotTransaction);

                                paymentTransaction.PurchaseAgreementNumber = model.ContractEntry.PurchaseAgreementNumber;
                                _paymentTransactionRepository.Update(paymentTransaction);
                            };

                            AppConfig appConfig = _appConfigRepository.GetCode("SERVER_FILE_PATH");

                            #region Send Email Attachments & SMS

                            List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                            EmailAttachmentViewModel attachment = new EmailAttachmentViewModel();

                            ProspectInfo prospectInfo = await GetProspectInfo(tempLotBooking);
                            BAFResponse bafForm = SetCustomerInfoBAF(tempLotBooking, paSeries, model.ContractEntry.TotalPriceAmount - model.ContractEntry.InventoryDiscount, prospectInfo);
                            SetPDFAsEmailAttachment3(bafForm.BAFFormHTML, String.Format("{0} - BAF", paSeries), "BAF", "pdf", appConfig.Value, out attachment, tempLotBooking.ProjectCode);
                            attachments.Add(attachment);

                            attachment = new EmailAttachmentViewModel();

                            String paForm = await SetPurchaseAgreementsForm(tempLotBooking, paSeries, bafForm.PaymentPlan, prospectInfo);
                            SetPDFAsEmailAttachment3(paForm, String.Format("{0} - PURCHASE AGREEMENT FORM", paSeries), "PA", "pdf", appConfig.Value, out attachment, tempLotBooking.ProjectCode);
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
                                        PANo = paSeries.IsSomething() ? paSeries : String.Empty,
                                        MobileNumber = cust.MobileNumber,
                                        CustomerName = cust.FirstName,
                                        UserId = cust.UserId,
                                        ReferenceNo = paymentTransaction.OrderRef
                                    });
                                }


                            }

                            //Send PA and BAF to Sales and Admin
                            if (model.ProjectCode.IsSomething())
                            {
                                //Set email of designated sales and admin
                                String supervisorProjectCode = "SALES_ADMIN_" + paymentTransaction.ProjectCode;
                                Reference supervisorEmail = _referenceRepository.GetByReferenceCode(supervisorProjectCode);
                                String emailTo = supervisorEmail.Name;

                                String message = String.Format("<html>The file attached is the unofficial Purchase Agreement Form and BAF of <b>{0} {1} {2}</b></html>", tempLotBooking.Customer.FirstName, tempLotBooking.Customer.MiddleName, tempLotBooking.Customer.LastName);
                                String emailSubject = "MyForestLake Lot Booking";
                                await EmailSender.SendMailAsync(message, emailSubject, emailTo, attachments);
                            }
                            #endregion
                        }
                        else
                        {
                            result.Messages.Add("Creation of Contract in PScloud Failed.");
                            result.Messages.Add(pmsResponse.Message);
                            //LogUtility.WriteLog(LogUtility.Types.Exception, "Create PMS Contract", pmsResponse.Message);
                        }
                    }
                }
                else
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Customer has a null parameter. Please contact your administrator.");
                }
            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                result.Messages.Add("An internal error occured. Please contact your administrator.");
                LogUtility.WriteLog(LogUtility.Types.Exception, "Create PMS Contract", ex.Message);


            }

            return result;

        }

        #endregion

        #region Email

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

        private void SetPDFAsEmailAttachment2(String html, String fileName, out EmailAttachmentViewModel emailAttachment)
        {
            HtmlToPdf converter = new HtmlToPdf();

            PdfDocument doc = converter.ConvertHtmlString(html);
            var byteData = doc.Save();

            doc.Close();

            emailAttachment = new EmailAttachmentViewModel()
            {
                FileByte = byteData,
                FileName = fileName
            };
        }

        public void SetPDFAsEmailAttachment3(String html, String fileName, String fileClassification, String fileType, String filePath, out EmailAttachmentViewModel emailAttachment, String Site)
        {
            var path = String.Format("{0}\\{1}\\", "C:\\Files_TEST", fileClassification);
            HtmlToPdf converter = new HtmlToPdf();
            PdfDocument doc = null;

            try
            {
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
                if (Site == "MNG" && fileClassification == "PA")
                {
                    converter.Options.PdfPageSize = PdfPageSize.Custom;
                    converter.Options.PdfPageCustomSize = new SizeF(1000, 2000);
                }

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

        #endregion

        #region Test Methods

        public async Task<ActionResult> TestPAForm()
        {
            int id = _tempLotBookingRepository.GetAll().LastOrDefault().IsSomething() ? _tempLotBookingRepository.GetAll().LastOrDefault().Id : 0;
            var tempLotBooking = _tempLotBookingRepository.GetById(id);
            var prospectInfo = await GetProspectInfo(tempLotBooking);

            //var x = SetPurchaseAgreementsForm(tempLotBooking, "TEST101", "PAYMENT_TERM_TEST", prospectInfo);

            #region Send Email Attachments

            AppConfig appConfig = _appConfigRepository.GetCode("SERVER_FILE_PATH");

            String message = String.Format("<html><b>Hi {0}</b> <br/><br/> Your lot booking was successful. <br/><br/> Attached file is your BAF and Purchase Agreement Forms. <br/> Please note that the attached file is not the official BAF and Purchase Agreement Forms. </html>", String.Format("{0}, {1} {2}", tempLotBooking.Customer.LastName, tempLotBooking.Customer.FirstName, tempLotBooking.Customer.MiddleName));
            String emailTo = tempLotBooking.Customer.EmailAddress;
            String emailSubject = "Lot Booking Successful";
            List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
            EmailAttachmentViewModel attachment = new EmailAttachmentViewModel();

            BAFResponse bafForm = SetCustomerInfoBAF(tempLotBooking, "PA-TEST", tempLotBooking.LotListPrice, prospectInfo);
            SetPDFAsEmailAttachment3(bafForm.BAFFormHTML, "BAF", "BAF", "pdf", appConfig.Value, out attachment, tempLotBooking.ProjectCode);
            //SetPDFAsEmailAttachment(bafForm.BAFFormHTML, "BAF Form.pdf", bafStream, out attachment);
            attachments.Add(attachment);

            attachment = new EmailAttachmentViewModel();
            String paForm = await SetPurchaseAgreementsForm(tempLotBooking, "PA-TEST", bafForm.PaymentPlan, prospectInfo);
            SetPDFAsEmailAttachment3(bafForm.BAFFormHTML, "PA Form", "PA", "pdf", appConfig.Value, out attachment, tempLotBooking.ProjectCode);
            attachments.Add(attachment);

            //await EmailSender.SendMailAsync(message, emailSubject, emailTo, attachments);

            #endregion

            return null;
        }

        public async Task<ActionResult> DataFeedTest()
        {
            try
            {
                var successCode = String.Empty;
                var payRef = String.Empty;
                var reference = String.Empty;
                var src = String.Empty;

                if (Request.Form["successcode"].IsSomething())
                {
                    successCode = Request.Form["successcode"].ToString();
                }

                if (Request.Form["PayRef"].IsSomething())
                {
                    payRef = Request.Form["PayRef"].ToString();
                }

                if (Request.Form["Ref"].IsSomething())
                {
                    reference = Request.Form["Ref"].ToString();
                }

                if (Request.Form["src"].IsSomething())
                {
                    src = Request.Form["src"].ToString();
                }

                Response.Write("OK");

                PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(reference);

                if (successCode.Equals("0")) //successful
                {

                    if (paymentTransaction.IsSomething())
                    {
                        paymentTransaction.PaymentRef = payRef;

                        if (paymentTransaction.PaymentFrom.Code == "PAYMENT_FROM_SOA")
                        {
                            DataFeedHandling(successCode, paymentTransaction, false);
                        }
                        else if (paymentTransaction.PaymentFrom.Code == "PAYMENT_FROM_LOT_BOOKING")
                        {
                            await CreatePMSContract(reference);
                            DataFeedHandling(successCode, paymentTransaction, false);
                        }
                    }
                }
                else
                {
                    if (paymentTransaction.IsSomething())
                    {
                        paymentTransaction.PaymentRef = payRef;
                        DataFeedHandling(successCode, paymentTransaction, src == "2053" || src == "2047" ? true : false);
                    }
                }


            }
            catch (Exception ex)
            {

                LogUtility.WriteLog(LogUtility.Types.Exception, "Data Feed Test", ex.Message);
            }

            return View();
        }

        public async Task<ActionResult> TestContractCreation()
        {
            String reference = "LB20200000192";
            await CreatePMSContract(reference);


            return null;
        }

        private async Task CreatePMSContract_OLD(String refNo)
        {
            try
            {
                using (HttpClient client = new HttpClient(), numberSeriesClient = new HttpClient(), prospectClient = new HttpClient(), prospectSeriesClient = new HttpClient())
                {
                    var host = WebAuthObject.PSCLocalApi;


                    TempLotBooking tempLotBooking = _tempLotBookingRepository.GetByReferenceCode(refNo);
                    if (tempLotBooking.IsSomething())
                    {
                        LotBookingParam model = new LotBookingParam();

                        model.ProjectCode = tempLotBooking.ProjectCode;


                        String userProjectCodes = CheckUserProjectCodes.GenerateProjectCodes(tempLotBooking.Customer.User.ProjectCodes, model.ProjectCode);
                        tempLotBooking.Customer.User.ProjectCodes = userProjectCodes;
                        _userRepository.Update(tempLotBooking.Customer.User);

                        string getProspectByEmailURL = String.Format("{0}/api/Reference/GetProspectByEmail?email={1}&paNo={2}&projectCode={3}", host, tempLotBooking.Customer.EmailAddress, String.Empty, model.ProjectCode);

                        prospectClient.BaseAddress = new Uri(getProspectByEmailURL);
                        prospectClient.DefaultRequestHeaders.Accept.Clear();
                        prospectClient.DefaultRequestHeaders.Accept.Add(new System.Net.Http.Headers.MediaTypeWithQualityHeaderValue("application/json"));
                        HttpResponseMessage prospectResponse = await prospectClient.GetAsync(getProspectByEmailURL);

                        if (prospectResponse.IsSuccessStatusCode)
                        {
                            var prospectJSONData = prospectResponse.Content.ReadAsStringAsync().Result;
                            var prospectData = JsonConvert.DeserializeObject<PMSProspectModel>(prospectJSONData);


                            string seriesURL = String.Format("{0}/api/Reference/GetPANoSeries?projectCode={1}&lotId={2}", host, model.ProjectCode, String.Format("{0}_{1}", tempLotBooking.LotId, tempLotBooking.LotKey));

                            numberSeriesClient.BaseAddress = new Uri(seriesURL);
                            numberSeriesClient.DefaultRequestHeaders.Accept.Clear();
                            numberSeriesClient.DefaultRequestHeaders.Accept.Add(new System.Net.Http.Headers.MediaTypeWithQualityHeaderValue("application/json"));

                            HttpResponseMessage seriesResponse = await numberSeriesClient.GetAsync(seriesURL);

                            if (seriesResponse.IsSuccessStatusCode)
                            {
                                model.IsBuyerExisting = true;

                                if (prospectData.IsNothing())
                                {
                                    string getProspectSeriesURL = String.Format("{0}/api/Reference/GetProspectSeries?projectCode={1}", host, model.ProjectCode);

                                    prospectSeriesClient.BaseAddress = new Uri(getProspectSeriesURL);
                                    prospectSeriesClient.DefaultRequestHeaders.Accept.Clear();
                                    prospectSeriesClient.DefaultRequestHeaders.Accept.Add(new System.Net.Http.Headers.MediaTypeWithQualityHeaderValue("application/json"));

                                    HttpResponseMessage prospectSeriesResponse = await prospectSeriesClient.GetAsync(getProspectSeriesURL);

                                    if (prospectSeriesResponse.IsSuccessStatusCode)
                                    {
                                        var prospectCodeJSONData = prospectSeriesResponse.Content.ReadAsStringAsync().Result;
                                        var prospectCode = JsonConvert.DeserializeObject<String>(prospectCodeJSONData);

                                        var prospectModel = new PMSProspectModel(tempLotBooking.Customer);
                                        prospectModel.ProspectId = prospectCode;
                                        prospectModel.Id = Guid.NewGuid();
                                        prospectModel.CompositeKey = DateTime.Today.ToString("yyyyMMdd");

                                        var otherInfoModel = new PMSOtherInfoModel(tempLotBooking.Customer);
                                        otherInfoModel.ProspectId = prospectModel.Id;
                                        otherInfoModel.ProspectKey = prospectModel.CompositeKey;

                                        //var employerModel = new PMSBusinessEmployerModel(tempLotBooking.Customer);
                                        //employerModel.ProspectId = prospectModel.Id;
                                        //employerModel.ProspectKey = prospectModel.CompositeKey;

                                        model.IsBuyerExisting = false;
                                        model.Prospect = prospectModel;
                                        model.Beneficiary = otherInfoModel;
                                        //model.BusinessEmployerInformation = employerModel;

                                        //Set Id for Contract Entry
                                        tempLotBooking.ProspectId = prospectModel.Id;
                                        tempLotBooking.ProspectKey = prospectModel.CompositeKey;
                                    }
                                }

                                var paJSONData = seriesResponse.Content.ReadAsStringAsync().Result;
                                var paNo = JsonConvert.DeserializeObject<String>(paJSONData);

                                model.IsFromCustomerPortal = true;
                                model.ContractEntry = new PMSContractModel(tempLotBooking);
                                model.ContractEntry.CreatedBy = "system";
                                model.PaymentTermDetails = tempLotBooking.BookingPaymentTermDetails.Select(t => new PMSPaymentTermDetail(t)).ToList();
                                model.BillingDetails = tempLotBooking.BookingInvoices.Select(t => new PMSBillingDetail(t)).ToList();
                                model.ContractEntry.PurchaseAgreementNumber = paNo;


                                var bookingURL = String.Format("{0}/api/Reference/BookLotOnline", host);
                                var bookingParamJSON = JsonConvert.SerializeObject(model);
                                var data = new StringContent(bookingParamJSON, Encoding.UTF8, "application/json");
                                var bookingResponse = await client.PostAsync(bookingURL, data);

                                string bookingJSONResult = bookingResponse.Content.ReadAsStringAsync().Result;
                                var bookingResult = JsonConvert.DeserializeObject<PMSMessageResponse>(bookingJSONResult);

                                if (bookingResult.IsSuccess)
                                {
                                    PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(refNo);
                                    if (paymentTransaction.IsSomething())
                                    {
                                        paymentTransaction.Status = "0";
                                        paymentTransaction.PurchaseAgreementNumber = paNo;
                                        _paymentTransactionRepository.Update(paymentTransaction);
                                    };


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
                                    String message = String.Format("<html><b>Hi {0}</b> <br/><br/> Your lot booking was successful. <br/><br/> Attached file is your BAF and Purchase Agreement Forms. </html>", String.Format("{0}, {1} {2}", tempLotBooking.Customer.LastName, tempLotBooking.Customer.FirstName, tempLotBooking.Customer.MiddleName));

                                    EmailParam emailParam = new EmailParam()
                                    {
                                        EmailTo = tempLotBooking.Customer.EmailAddress,
                                        EmailFrom = emailFrom,
                                        IsHtml = true,
                                        Message = message,
                                        Subject = "Lot Booking Successful",
                                        Attachments = new List<EmailAttachmentViewModel>()
                                    };

                                    EmailAttachmentViewModel attachment = new EmailAttachmentViewModel();

                                    using (MemoryStream bafStream = new MemoryStream(), paStream = new MemoryStream())
                                    {
                                        ProspectInfo prospectInfo = await GetProspectInfo(tempLotBooking);

                                        BAFResponse bafForm = SetCustomerInfoBAF(tempLotBooking, paNo, model.ContractEntry.LotListPrice, prospectInfo);

                                        SetPDFAsEmailAttachment(bafForm.BAFFormHTML, "BAF Form.pdf", bafStream, out attachment);

                                        emailParam.Attachments.Add(attachment);

                                        String paForm = await SetPurchaseAgreementsForm(tempLotBooking, paNo, bafForm.PaymentPlan, prospectInfo);

                                        SetPDFAsEmailAttachment(paForm, "Purchase Agreement Form.pdf", paStream, out attachment);

                                        emailParam.Attachments.Add(attachment);

                                        await EmailUtility.SendEmailAsync(emailConfig, emailParam);

                                    }

                                    #endregion


                                }

                            }
                        }
                    }
                }

            }
            catch (Exception ex)
            {
                LogUtility.WriteLog(LogUtility.Types.Exception, "Create PMS Contract", ex.Message);


            }

        }


        #endregion

    }
}