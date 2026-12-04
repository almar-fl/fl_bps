using ForestLake.BPS.Repository.Implementation;
using ForestLake.BPS.Repository.Interface;
using ForestLake.BPS.Web.Utilities;
using ForestLake.CoreLib.Helpers;
using ForestLake.CoreLib.Models;
using ForestLake.CoreLib.ViewModels;
using ForestLake.CoreLib.ViewModels.PaymentOptions;
using HashidsNet;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using System.Web;
using System.Web.Configuration;
using System.Web.Mvc;

namespace ForestLake.BPS.Web.Controllers
{
    public class SoaPaymentController : Controller
    {

        private PayPal.Api.Payment paypalpayment;
        private readonly IPaymentTransactionRepository _paymentTransactionRepository;
        private readonly ICustomerRepository _customerRepository;
        private readonly PayPal.Api.APIContext apiContext;
        private readonly IReferenceRepository _referenceRepository;

        public SoaPaymentController()
        {
            apiContext = PaypalConfiguration.GetAPIContext();
            AppDbContext context = new AppDbContext();
            _paymentTransactionRepository = new PaymentTransactionRepository(context);
            _customerRepository = new CustomerRepository(context);
            _referenceRepository = new ReferenceRepository(context);
        }
        // GET: SoaPayment
        public ActionResult Index()
        {
            return View();
        }

        public ActionResult Paid()
        {
            return View();
        }
        public ActionResult Expired()
        {
            return View();
        }
        public ActionResult PaypalSubmit(PaypalVM vm)
        {
            string payerId = Request.Params["PayerID"];
            string FailedAction = string.Empty;

            string orderRef = vm.Invoice;

            if (string.IsNullOrEmpty(payerId))
            {
                // ###Redirect URLS
                // These URLs will determine how the user is redirected from PayPal once they have either approved or canceled the payment.
                var baseURI = Request.Url.Scheme + "://" + Request.Url.Authority + "//SoaPayment/{0}?";

                List<PayPal.Api.Item> itemsL = new List<PayPal.Api.Item>();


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

                var guid = Convert.ToString((new Random()).Next(100000));
                var redirectUrl = baseURI + "guid=" + guid;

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

            return RedirectToAction(FailedAction, "SoaPayment", new { orderRef });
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
                return RedirectToAction("CancelledPaypalSOA", "SoaPayment", new { orderRef = orderRefWSpace });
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

                return RedirectToAction("SuccessPaypalSOA", "SoaPayment", new { orderRef = orderRefWSpace });
            }
            return RedirectToAction("FailedPaypalSOA", "SoaPayment", new { orderRef = orderRefWSpace }); ;
        }
        public async Task<ActionResult> SuccessPaypalSOA(string orderRef)
        {

            if (!WebAuthObject.IsProductionStage)
            {
                PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(orderRef);

                DataFeedHandling("0", paymentTransaction, false);

                CustomerName customerN = await APIHandler.GetPMSItem<CustomerName>("api/Reference/GetProspectNameById?id=" + paymentTransaction.ProspectId + "&projectCode=" + paymentTransaction.ProjectCode);


                if (customerN != null)
                {
                    string FullName = customerN.SurName + ", " + customerN.FirstName + ", " + customerN.MiddleName;
                    String emailTo = customerN.EmailAddress;
                    String emailSubject = "MyForestLake Customer Portal Notification";
                    string Htmlbody = EmailSender.soaEmailBody(FullName, paymentTransaction.LastModifiedDate, paymentTransaction.PurchaseAgreementNumber, paymentTransaction.OrderRef, "PHP " + paymentTransaction.Amount.ToString("#,##.00"));
                    List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                    await EmailSender.SendMailAsync(Htmlbody, emailSubject, emailTo, attachments);

                    await SMSUtility.Send(new SMSParam()
                    {
                        TemplateCode = "SMS_SUCCESSFUL_SOA_PAYMENT",
                        Amount = paymentTransaction.Amount.ToString("#,##.00"),
                        PANo = paymentTransaction.PurchaseAgreementNumber.IsSomething() ? paymentTransaction.PurchaseAgreementNumber : String.Empty,
                        //MobileNumber = "09165586408",
                        MobileNumber = customerN.MobileNumber,
                        CustomerName = customerN.FirstName,
                        UserId = null,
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
        public async Task<ActionResult> Success()
        {
            //Dragonpay Parameters
            var TransactionStatus = Request.QueryString["TransactionStatus"];
            var OrderRef = Request.QueryString["OrderRef"];
            var DragonpayRefNo = Request.QueryString["DragonpayRefNo"];
            var Param1 = Request.QueryString["Param1"];
            var Email = Request.QueryString["Email"];

            if (TransactionStatus == "S" && Param1 == "SOA_EXPRESS")
            {
                PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(OrderRef);
                if (paymentTransaction.Status != "0")
                {
                    paymentTransaction.PaymentRef = DragonpayRefNo;
                    paymentTransaction.Email = Email;
                    DataFeedHandling("0", paymentTransaction, false);

                    //send email to supervisors
                    String supervisorProjectCode = "SALES_ADMIN_" + paymentTransaction.ProjectCode;
                    Reference supervisorEmail = _referenceRepository.GetByReferenceCode(supervisorProjectCode);

                    String Message = String.Format("<html><label>Good Day, Sales Admin Supervisor!</label> <br/><br/> <label>This is to notify you that a customer has paid a successful online transaction on <b>{1}</b> with Reference No: <b>{0}</b>. Please be informed that this transaction must issue an official receipt as soon as possible.</label> <br/><br/> <label>Thank you and God bless,</label> <br/> <label>MyForestLake Customer Portal</label></html>", paymentTransaction.OrderRef, paymentTransaction.CreatedDate.ToString("dddd, dd MMMM yyyy"));
                    String EmailSubject = "MyForestLake Customer Portal Notification";
                    String EmailTo = supervisorEmail.Name;
                    await EmailSender.SendMailAsync(Message, EmailSubject, EmailTo, null);

                    CustomerName customerN = await APIHandler.GetPMSItem<CustomerName>("api/Reference/GetProspectNameById?id=" + paymentTransaction.ProspectId + "&projectCode=" + paymentTransaction.ProjectCode);

                    if (customerN != null)
                    {
                        string FullName = customerN.SurName + ", " + customerN.FirstName + ", " + customerN.MiddleName;
                        String emailTo = customerN.EmailAddress;
                        //String emailTo = "jhgellido@forestlakeparks.com";

                        String emailSubject = "MyForestLake Customer Portal Notification";

                        string Htmlbody = EmailSender.soaEmailBody(FullName, paymentTransaction.LastModifiedDate, paymentTransaction.PurchaseAgreementNumber, paymentTransaction.OrderRef, "PHP " + paymentTransaction.Amount.ToString("#,##.00"));
                        List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                        await EmailSender.SendMailAsync(Htmlbody, emailSubject, emailTo, attachments);

                        await SMSUtility.Send(new SMSParam()
                        {
                            TemplateCode = "SMS_SUCCESSFUL_SOA_PAYMENT",
                            Amount = paymentTransaction.Amount.ToString("#,##.00"),
                            PANo = paymentTransaction.PurchaseAgreementNumber.IsSomething() ? paymentTransaction.PurchaseAgreementNumber : String.Empty,
                            //MobileNumber = "09165586408",
                            MobileNumber = customerN.MobileNumber,
                            CustomerName = customerN.FirstName,
                            UserId = null,
                            ReferenceNo = paymentTransaction.OrderRef
                        });
                    }
                }
            }
            //else
            //{
            //    var orderRef = Request.QueryString["Ref"].IsSomething() ? Request.QueryString["Ref"].ToString() : String.Empty;
            //    PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(orderRef);
            //    DataFeedHandling("0", paymentTransaction, false);
            //    CustomerName customerN = await APIHandler.GetPMSItem<CustomerName>("api/Reference/GetProspectNameById?id=" + paymentTransaction.ProspectId + "&projectCode=" + paymentTransaction.ProjectCode);
            //    if (customerN != null)
            //    {
            //        string FullName = customerN.SurName + ", " + customerN.FirstName + ", " + customerN.MiddleName;
            //        String emailTo = customerN.EmailAddress;
            //        //String emailTo = "jhgellido@forestlakeparks.com";

            //        String emailSubject = "MyForestLake Customer Portal Notification";

            //        string Htmlbody = EmailSender.soaEmailBody(FullName, paymentTransaction.LastModifiedDate, paymentTransaction.PurchaseAgreementNumber, paymentTransaction.OrderRef, "PHP " + paymentTransaction.Amount.ToString("#,##.00"));
            //        List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
            //        await EmailSender.SendMailAsync(Htmlbody, emailSubject, emailTo, attachments);

            //        await SMSUtility.Send(new SMSParam()
            //        {
            //            TemplateCode = "SMS_SUCCESSFUL_SOA_PAYMENT",
            //            Amount = paymentTransaction.Amount.ToString("#,##.00"),
            //            PANo = paymentTransaction.PurchaseAgreementNumber.IsSomething() ? paymentTransaction.PurchaseAgreementNumber : String.Empty,
            //            //MobileNumber = "09165586408",
            //            MobileNumber = customerN.MobileNumber,
            //            CustomerName = customerN.FirstName,
            //            UserId = null,
            //            ReferenceNo = paymentTransaction.OrderRef
            //        });
            //    }
            //}

            return View();
        }

        public async Task<ActionResult> PesoPaySuccess()
        {
            var orderRef = Request.QueryString["Ref"].IsSomething() ? Request.QueryString["Ref"].ToString() : String.Empty;
            var paymentRef = Request.QueryString["PaymentRef"].IsSomething() ? Request.QueryString["PaymentRef"].ToString() : String.Empty;
            var hashids = new Hashids(WebConfigurationManager.AppSettings["hashedIdSalt"], Int32.Parse(WebConfigurationManager.AppSettings["soacharpayment"]));
            PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByOrderRefAndPaymentRef(orderRef, hashids.Decode(paymentRef)[0]);
            paymentTransaction.PaymentRef = paymentRef;
            DataFeedHandling("0", paymentTransaction, false);

            //send email to supervisors
            String supervisorProjectCode = "SALES_ADMIN_" + paymentTransaction.ProjectCode;
            Reference supervisorEmail = _referenceRepository.GetByReferenceCode(supervisorProjectCode);

            String Message = String.Format("<html><label>Good Day, Sales Admin Supervisor!</label> <br/><br/> <label>This is to notify you that a customer has paid a successful online transaction on <b>{1}</b> with Reference No: <b>{0}</b>. Please be informed that this transaction must issue an official receipt as soon as possible.</label> <br/><br/> <label>Thank you and God bless,</label> <br/> <label>MyForestLake Customer Portal</label></html>", paymentTransaction.OrderRef, paymentTransaction.CreatedDate.ToString("dddd, dd MMMM yyyy"));
            String EmailSubject = "MyForestLake Customer Portal Notification";
            String EmailTo = supervisorEmail.Name;
            await EmailSender.SendMailAsync(Message, EmailSubject, EmailTo, null);



            //await SMSUtility.Send(new SMSParam()
            //{
            //    TemplateCode = "SMS_SUCCESSFUL_SOA_PAYMENT",
            //    Amount = paymentTransaction.Amount.ToString("#,##.00"),
            //    PANo = paymentTransaction.PurchaseAgreementNumber.IsSomething() ? paymentTransaction.PurchaseAgreementNumber : String.Empty,
            //    MobileNumber = "09777751997",
            //    CustomerName = "Yson",
            //    UserId = null,
            //    ReferenceNo = paymentTransaction.OrderRef
            //});




            CustomerName customerN = await APIHandler.GetPMSItem<CustomerName>("api/Reference/GetProspectNameById?id=" + paymentTransaction.ProspectId + "&projectCode=" + paymentTransaction.ProjectCode);



            if (customerN != null)
            {
                string FullName = customerN.SurName + ", " + customerN.FirstName + ", " + customerN.MiddleName;
                String emailTo = customerN.EmailAddress;
                //String emailTo = "jhgellido@forestlakeparks.com";



                String emailSubject = "MyForestLake Customer Portal Notification";



                string Htmlbody = EmailSender.soaEmailBody(FullName, paymentTransaction.LastModifiedDate, paymentTransaction.PurchaseAgreementNumber, paymentTransaction.OrderRef, "PHP " + paymentTransaction.Amount.ToString("#,##.00"));
                List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                await EmailSender.SendMailAsync(Htmlbody, emailSubject, emailTo, attachments);



                await SMSUtility.Send(new SMSParam()
                {
                    TemplateCode = "SMS_SUCCESSFUL_SOA_PAYMENT",
                    Amount = paymentTransaction.Amount.ToString("#,##.00"),
                    PANo = paymentTransaction.PurchaseAgreementNumber.IsSomething() ? paymentTransaction.PurchaseAgreementNumber : String.Empty,
                    //MobileNumber = "09165586408",
                    MobileNumber = customerN.MobileNumber,
                    CustomerName = customerN.FirstName,
                    UserId = null,
                    ReferenceNo = paymentTransaction.OrderRef
                });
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
            if (Request.QueryString["Status"] != "S" && Request.QueryString["Param1"] == "SOA_EXPRESS")
            {
                var OrderRef = Request.QueryString["OrderRef"].IsSomething() ? Request.QueryString["OrderRef"].ToString() : String.Empty;
                PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(OrderRef);
                DataFeedHandling("1", paymentTransaction, false);
            }
            else
            {
                var orderRef = Request.QueryString["Ref"].IsSomething() ? Request.QueryString["Ref"].ToString() : String.Empty;
                PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(orderRef);
                DataFeedHandling("1", paymentTransaction, false);
            }
            return View();
        }
        public ActionResult PesoPayFailed()
        {
            var paymentRef = Request.QueryString["PaymentRef"].IsSomething() ? Request.QueryString["PaymentRef"].ToString() : String.Empty;
            var hashids = new Hashids(WebConfigurationManager.AppSettings["hashedIdSalt"], Int32.Parse(WebConfigurationManager.AppSettings["soacharpayment"]));
            PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetById(hashids.Decode(paymentRef)[0]);
            if (paymentTransaction != null)
            {
                paymentTransaction.PaymentRef = paymentRef;
                DataFeedHandling("1", paymentTransaction, true);
            }
            return View();
        }

        public ActionResult PesoPayCancelled()
        {
            var paymentRef = Request.QueryString["PaymentRef"].IsSomething() ? Request.QueryString["PaymentRef"].ToString() : String.Empty;
            var hashids = new Hashids(WebConfigurationManager.AppSettings["hashedIdSalt"], Int32.Parse(WebConfigurationManager.AppSettings["soacharpayment"]));
            PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetById(hashids.Decode(paymentRef)[0]);
            if(paymentTransaction != null)
            {
                paymentTransaction.PaymentRef = paymentRef;
                DataFeedHandling("1", paymentTransaction, true);
            }
            return View();
        }

        private void DataFeedHandling(String statusCode, PaymentTransaction paymentTransaction, bool isCancelled)
        {
            paymentTransaction.Status = statusCode;

            if (isCancelled)
            {
                List<PaymentTransaction> paymentTransactions = new List<PaymentTransaction>();
                paymentTransactions.Add(paymentTransaction);
            }
            else
            {
                _paymentTransactionRepository.Update(paymentTransaction);
            }
        }
    }
}