using ForestLake.BPS.Repository.Implementation;
using ForestLake.BPS.Repository.Interface;
using ForestLake.CoreLib.Configs;
using ForestLake.CoreLib.Helpers;
using ForestLake.CoreLib.Models;
using ForestLake.CoreLib.ViewModels;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Web;
using System.Web.Mvc;
using System.Web.Routing;
using System.Web.Security;
using ForestLake.BPS.Web.Utilities;
using HashidsNet;
using System.Web.Configuration;

namespace ForestLake.BPS.Web.Controllers
{
    public class PublicController : BaseController, IAuthenticationControl<UserAuthenticationViewModel>
    {
        private readonly IUserRepository _userRepository;
        private readonly IAppConfigRepository _appConfigRepository;
        private readonly ICustomerRepository _customerRepository;
        private readonly IReferenceRepository _referenceRepository;
        private readonly ISocialMediaAccountRepository _socialMediaAccountRepository;
        private readonly IRoleRepository _roleRepository;
        private readonly IOTPRepository _oTPRepository;
        private readonly INewCustomersRepository _newCustomersRepository;


        public PublicController()
        {
            AppDbContext context = new AppDbContext();
            _userRepository = new UserRepository(context);
            _appConfigRepository = new AppConfigRepository(context);
            _customerRepository = new CustomerRepository(context);
            _referenceRepository = new ReferenceRepository(context);
            _socialMediaAccountRepository = new SocialMediaAccountRepository(context);
            _oTPRepository = new OTPRepository(context);
            _roleRepository = new RoleRepository(context);
            _newCustomersRepository = new NewCustomersRepository(context);
        }

        [AllowAnonymous]
        public ActionResult LogIn()
        {
            SignOut();
            return View();
        }

        [HttpPost]
        [AllowAnonymous]
        [ValidateAntiForgeryToken]
        public ActionResult LogIn(UserAuthenticationViewModel model)
        {
            String token = Request.Form["__RequestVerificationToken"];
            if (ModelState.IsValid)
            {

                User user = null;
                MessageResponse authenticationResponse = Authenticate(model.Username, model.Password, out user);
                if (authenticationResponse.IsSuccessful && user.IsSomething())
                {
                    Customer customer = new Customer();
                    customer = _customerRepository.GetById(user.Id);
                    model.Id = user.Id;
                    model.IsFirstLogIn = user.IsFirstLogIn;
                    model.ProjectCodes = user.ProjectCodes;
                    model.FullName = user.CustomerName;
                    model.FirstName = customer.FirstName;
                    model.MiddleName = customer.MiddleName;
                    model.LastName = customer.LastName;
                    model.IsRegistrationCompleted = true;
                    model.IsAgent = user.IsAgent;
                    model.AgentId = user.DefaultAgentID;
                    model.AgentLevelCode = user.AgentLevelCode;

                    SignIn(model, false);
                    return RedirectToAction("Index", "Home");
                }
                else
                {
                    foreach (var item in authenticationResponse.Messages)
                    {
                        ModelState.AddModelError("", item);
                    }
                }
            }


            return View(model);
        }

        public MessageResponse Authenticate(String username, String password, out User user)
        {
            MessageResponse result = new MessageResponse();
            user = null;
            result = _userRepository.Authenticate(username, password, out user);
            return result;
        }

        [AllowAnonymous]
        public ActionResult SignUp()
        {
            return View();
        }

        [AllowAnonymous]
        public ActionResult RegistrationSuccess(String username)
        {
            ViewBag.Username = username;

            return View();
        }

        [HttpGet]
        [AllowAnonymous]
        public ActionResult VerifyEmail(int id)
        {
            ErrorViewModel errorVM = new ErrorViewModel();

            User user = _userRepository.GetById(id);

            if (user.IsSomething())
            {
                if (user.IsVerified)
                {
                    errorVM.IsValid = false;
                    errorVM.Message = "User is already verified.";
                    return RedirectToAction("VerifyEmailResult", errorVM);
                }
                else if (DateTime.Now > user.VerificationExpiration)
                {
                    errorVM.IsValid = false;
                    errorVM.Message = "Link has already expired. Try to sign up new account.";
                    return RedirectToAction("VerifyEmailResult", errorVM);
                }
                else
                {
                    MessageResponse result = new MessageResponse();
                    String password = HashUtility.GenerateHash();

                    user.IsVerified = true;
                    user.LastModifiedBy = user.CreatedBy;
                    user.PasswordHash = Cryptography.GetMd5Hash(String.Concat(Cryptography.Encrypt(user.Username, true), Cryptography.Encrypt(password, true)));

                    result = _userRepository.Update(user);

                    if (result.IsSuccessful)
                    {

                        Customer customer = _customerRepository.GetByUserId(id);

                        #region SendEmail
                        String message = String.Format("<html><div style='background-image: url(https://portal.forestlakeparks.com/Content/images/email-backgrounds.jpg);background-repeat: no-repeat; background-position:top; position: fixed; font-family: Calibri; width: 950px'><div style='padding-top:230px; padding-left: 150px; padding-right: 150px; padding-bottom: 400px;'><center><h1 style='margin:0; font-size: 30px; margin-bottom: 15px; color:#006a40;'>Your Registration was Successful!</h1></center><p style='margin:0; font-size: 20px; margin-bottom: 15px;'>Welcome to MyForestLake Customer Portal</p><div style='margin-bottom: 15px;'><h1 style='margin:0; font-size: 20px;'>Hi {0}</p></div><div style='margin-bottom: 15px;'><p style='margin:0; font-size: 20px;'>Please see your account details below</p><p style='margin:0; font-size: 20px;'><strong>Username:</strong> {1}</p><p style='margin:0; font-size: 20px;'><strong>Password:</strong> {2}</p></div><div style='margin-bottom: 15px;'><p style='margin:0; font-size: 20px;'>Here's what you can do today</p><ul><li style='margin:0; font-size: 20px;'>View your account information</li><li style='margin:0; font-size: 20px;'>Purchase Lot/s</li><li style='margin:0; font-size: 20px;'>View your dues online</li></ul></div><div style='margin-bottom: 15px;'><p style='margin:0; font-size: 20px;'>Click <a href='{3}'>here</a> to login</p></div><div style='margin-bottom: 15px;'><p style='margin:0; font-size: 20px;'>Kind Regards,</p><p style='margin:0; font-size: 20px; color:#006a40;'>Forest Lake</p></div></div></div></html>", String.Format("{0} {1} {2}", customer.FirstName, customer.MiddleName, customer.LastName), customer.User.Username, password, Url.Action("LogIn", "Public", null, Request.Url.Scheme));
                        String emailTo = customer.EmailAddress;
                        String emailSubject = "Welcome to myForestLake Customer Portal";
                        List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();

                        EmailSender.SendMail(message, emailSubject, emailTo, attachments);

                        #endregion  


                        errorVM.IsValid = true;
                        errorVM.Message = "You have successfully verified your account. You may now log in to myForestLake.";
                        return RedirectToAction("VerifyEmailResult", errorVM);
                    }
                    else
                    {
                        errorVM.IsValid = false;
                        errorVM.Message = result.Messages.FirstOrDefault();
                        return RedirectToAction("VerifyEmailResult", errorVM);
                    }
                }
            }
            else
            {
                errorVM.IsValid = false;
                errorVM.Message = "User was not found.";
                return RedirectToAction("VerifyEmailResult", errorVM);
            }
        }

        [HttpGet]
        [AllowAnonymous]
        public ActionResult VerifyEmailResult(ErrorViewModel model)
        {
            return View(model);
        }

        [AllowAnonymous]
        public ActionResult Register()
        {
            return View();
        }

        [AllowAnonymous]
        public ActionResult ForgotPassword()
        {
            return View();
        }

        [AllowAnonymous]
        public ActionResult ResetPassword(int id, string email)
        {
            ErrorViewModel errorVM = new ErrorViewModel();

            try
            {
                Customer customer = _customerRepository.GetByUserId(id);
                if (customer.IsSomething() && customer.EmailAddress == email)
                {
                    User user = customer.User;
                    String password = HashUtility.GenerateHash();

                    user.LastModifiedBy = email;
                    user.PasswordHash = Cryptography.GetMd5Hash(String.Concat(Cryptography.Encrypt(customer.User.Username, true), Cryptography.Encrypt(password, true)));

                    MessageResponse response = _userRepository.Update(user);
                    errorVM.IsValid = response.IsSuccessful;

                    if (response.IsSuccessful)
                    {
                        errorVM.Message = "You have succesfully reset your password. Your new password was sent to your email address.";

                        #region SEND EMAIL

                        String message = String.Format("<html><b>Hi {0},</b> <br/><br/> Your password has been reset, below are your new credentials. Please don't forget to change your password upon logging in. <br/> <br/> <b>Username:</b> {2} <br/> <b>New Pasword:</b> {1} </html>", String.Format("{0} {1} {2}", customer.FirstName, customer.MiddleName, customer.LastName), password, user.Username);
                        String emailTo = customer.EmailAddress;
                        String emailSubject = "MyForestLake Password Reset";
                        List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();

                        EmailSender.SendMail(message, emailSubject, emailTo, attachments);

                        #endregion
                    }
                    else
                    {
                        errorVM.Message = "Password reset failed. Kindly contact our support or try again.";
                        LogUtility.WriteLog(LogUtility.Types.Exception, "Reset Password", response.Messages.FirstOrDefault());
                    }
                }
                else
                {
                    errorVM.IsValid = false;
                    errorVM.Message = "Account was not found in our records.";
                }
            }
            catch (Exception ex)
            {
                errorVM.IsValid = false;
                errorVM.Message = "Something went wrong with password reset. Kindly contact our support or try again.";
                LogUtility.WriteLog(LogUtility.Types.Exception, "Reset Password", ex.Message);
            }

            return View(errorVM);
        }

        public Boolean SignIn(UserAuthenticationViewModel model, Boolean createPersistentCookie)
        {
            if (model.IsSomething())
            {

                AuthenticationViewModel userVM = new AuthenticationViewModel()
                {
                    UI = model.Id,
                    UN = model.Username,
                    FL = model.IsFirstLogIn,
                    PC = model.ProjectCodes,
                    FN = model.FullName,
                    RC = model.IsRegistrationCompleted,
                    IA = model.IsAgent,
                    AI = model.AgentId,
                    ALC = model.AgentLevelCode,
                    CFN = model.FirstName,
                    CMN = model.MiddleName,
                    CLN = model.LastName,

                };

                HttpContext.Response.SetAuthCookieValues<AuthenticationViewModel>(model.Username, createPersistentCookie, String.Empty, true, 60, userVM);
                return true;
            }
            return false;
        }

        [HttpPost]
        [AllowAnonymous]
        public JsonResult LogInUsingSocialMedia([System.Web.Http.FromBody]SocialMediaLogInViewModel model)
        {
            MessageResponse response = new MessageResponse();

            try
            {
                
                Reference socialMediaType = _referenceRepository.GetByReferenceCode(model.Type);
                SocialMediaAccount socialMediaAccount = _socialMediaAccountRepository.GetByAccountType(model.UserId, socialMediaType.Id);

                if (socialMediaAccount.IsNothing())
                {
                    int id = 0;
                    string username = String.Empty;
                    string projectCodes = String.Empty;
                    string fullName = String.Empty;
                    bool isRegistrationCompleted = false;

                    Customer customerExisting = _customerRepository.GetCustomerByEmail(model.EmailAddress);

                    if (customerExisting.IsNothing())
                    {
                        //User Info
                        User user = new User()
                        {
                            PasswordHash = Cryptography.GetMd5Hash(String.Concat(Cryptography.Encrypt(model.EmailAddress, true), Cryptography.Encrypt(HashUtility.GenerateHash(), true))),
                            ProjectCodes = String.Empty,
                            IsActive = true,
                            IsFirstLogIn = false,
                            IsVerified = true,
                            VerificationExpiration = DateTime.Now.AddMinutes(20),
                            Username = model.EmailAddress,
                            CreatedBy = model.EmailAddress
                        };

                        //Customer Info
                        Customer customer = new Customer()
                        {
                            FirstName = model.FirstName.ToUpper(),
                            MiddleName = model.MiddleName.IsSomething() ? model.MiddleName.ToUpper() : String.Empty,
                            LastName = model.LastName.ToUpper(),
                            MobileNumber = String.Empty,
                            EmailAddress = model.EmailAddress,
                            Birthdate = DateTime.Now,
                            Occupation = String.Empty,
                            CivilStatusIdKey = String.Empty,
                            NationalityIdKey = String.Empty,
                            Gender = String.Empty,
                            BarangayIdKey = String.Empty,
                            ProvinceIdKey = String.Empty,
                            TownCityIdKey = String.Empty,
                            PostalAddressTypeIdKey = String.Empty,
                            DistrictIdKey = String.Empty,
                            Street = String.Empty,
                            Country = "PHL",
                            BillingInformationCountry = String.Empty,
                            BillingInformationBarangayIdKey = String.Empty,
                            BillingInformationProvinceIdKey = String.Empty,
                            BillingInformationTownCityIdKey = String.Empty,
                            BillingInformationDistrictIdKey = String.Empty,
                            BillingInformationStreet = String.Empty,
                            ContactFirstName = String.Empty,
                            ContactMiddleName = String.Empty,
                            ContactLastName = String.Empty,
                            ContactRelation = String.Empty,
                            ContactContactNumber = String.Empty,
                            ContactDateOfBirth = null,
                        };
                        customer.User = user;

                        //Social Media Account Info
                        SocialMediaAccount account = new SocialMediaAccount()
                        {
                            AccountId = model.UserId,
                            AccessToken = model.AccessToken,
                            SocialMediaTypeId = socialMediaType.Id,
                            IsRegistrationCompleted = false,
                            CustomerId = response.Id,
                            Customer = customer
                        };

                        response = _socialMediaAccountRepository.Create(account);

                        id = user.Id;
                        username = user.Username;
                        projectCodes = user.ProjectCodes;
                        fullName = user.CustomerName;
                    }
                    else
                    {
                        //Social Media Account Info
                        SocialMediaAccount account = new SocialMediaAccount()
                        {
                            AccountId = model.UserId,
                            AccessToken = model.AccessToken,
                            SocialMediaTypeId = socialMediaType.Id,
                            IsRegistrationCompleted = true,
                            CustomerId = customerExisting.Id,
                        };

                        response = _socialMediaAccountRepository.Create(account);

                        id = customerExisting.UserId;
                        username = customerExisting.User.Username;
                        projectCodes = customerExisting.User.ProjectCodes;
                        fullName = customerExisting.FullName;
                        isRegistrationCompleted = account.IsRegistrationCompleted;
                    }


                    if (response.IsSuccessful)
                    {
                        UserAuthenticationViewModel signInModel = new UserAuthenticationViewModel()
                        {
                            Id = id,
                            Username = username,
                            ProjectCodes = projectCodes,
                            FullName = fullName,
                            IsRegistrationCompleted = isRegistrationCompleted,
                        };

                        SignIn(signInModel, false);
                        response.Messages.Add(signInModel.IsRegistrationCompleted ? "COMPLETED_REGISTRATION" : "NEW_REGISTRATION");
                    }
                    else
                    {
                        foreach (var item in response.Messages)
                        {
                            LogUtility.WriteLog(LogUtility.Types.Exception, "Log in Social Media", item);
                        }

                        response.Messages.Add("Something went wrong. Please try again later.");
                    }
                }
                else
                {
                    User user = socialMediaAccount.Customer.User;

                    UserAuthenticationViewModel signInModel = new UserAuthenticationViewModel()
                    {
                        Id = socialMediaAccount.Customer.UserId,
                        Username = user.Username,
                        ProjectCodes = user.ProjectCodes,
                        FullName = socialMediaAccount.Customer.FullName,
                        IsRegistrationCompleted = socialMediaAccount.IsRegistrationCompleted,
                    };

                    SignIn(signInModel, false);
                    response.IsSuccessful = true;
                    response.Messages.Add(signInModel.IsRegistrationCompleted ? "COMPLETED_REGISTRATION" : "NEW_REGISTRATION");
                }

            }
            catch (Exception ex)
            {
                LogUtility.WriteLog(LogUtility.Types.Exception, "Log in Social Media", ex.Message);
                response.Messages.Add("Something went wrong. Please try again later.");
            }

            return Json(response);
        }

        public ActionResult LogOff()
        {
            SignOut();
            return RedirectToAction("Login");
        }

        public void SignOut()
        {
            FormsAuthentication.SignOut();
            WebAuthObject.RemoveAuthenticationCookie();
        }

        [HttpGet]
        [AllowAnonymous]
        public async System.Threading.Tasks.Task<ActionResult> TestOTP()
        {
           

            String mobileNo = "639190646546";

            OTPResponse response = await APIHandler.GenerateOTP(mobileNo);

            Response.Write(String.Concat("Status Code: ", response.StatusCode, " < br /> ", " Message: ", response.MessageId, " < br /> ", " SessionId: ", response.SessionId));

            OTP model = new OTP()
            {
                StatusCode = response.StatusCode,
                ContactNo = mobileNo,
                SessionId = response.SessionId
            };

            _oTPRepository.Create(model);

            //await SMSUtility.Send(new SMSParam()
            //{
            //    TemplateCode = "SMS_TEMPLATE_CHANGE_PASSWORD",
            //    //CustomerName = String.Format("{0}, {1} {2}", model.LastName, model.FirstName, model.MiddleName),
            //    CustomerName = "MARK",
            //    MobileNumber = "09190646546",
            //    Password = HttpUtility.UrlEncode("P@ssw0rd")
            //});

            return null;
        }

        [AllowAnonymous]
        public ActionResult ContactUs()
        {
            return View();
        }

        [HttpGet]
        [AllowAnonymous]
        public ActionResult ChallengeOTP()
        {
            return View();
        }

        [HttpPost]
        [AllowAnonymous]
        public async System.Threading.Tasks.Task<ActionResult> ChallengeOTP(ChallengeOTPTest model)
        {
            OTP otp = _oTPRepository.GetOTPBy("639190646546");
            OTPResponse response = new OTPResponse();
            if (otp.IsSomething())
            {
                response = await APIHandler.ChallengeOTP(otp.SessionId, model.OTP);
            }

            model.StatusCode = response.StatusCode;
            model.TokenStatus = response.TokenStatus;

            //SMSResponse sMSResponse = await APIHandler.SendSMS("09190646546", "Hi Mark ");
            //model.StatusCode = sMSResponse.message_id;

            return View(model);
        }

        [HttpGet]
        [AllowAnonymous]
        public ActionResult Unauthorized()
        {
            return View();
        }

        [HttpGet]
        [AllowAnonymous]
        public ActionResult NoRegisteredMobileNumber()
        {
            return View();
        }

        [HttpGet]
        [AllowAnonymous]
        public ActionResult DigitalAgentRegistration()
        {
            return View();
        }

        [HttpGet]
        [AllowAnonymous]
        public ActionResult CreatePortalAsAgent()
        {
            return View();
        }

        [HttpGet]
        [AllowAnonymous]
        public ActionResult VerifyAccount()
        {
            var hashids = new Hashids(WebConfigurationManager.AppSettings["hashedIdSalt"], 11);
            var decodedId = hashids.DecodeLong(Request.Params["Id"]);
            if (decodedId.Length > 0)
            {
                NewCustomers newCustomers = _newCustomersRepository.GetByMobileNumber(decodedId[0].ToString());
                if (newCustomers.IsSomething())
                {
                    if (newCustomers.IsVerified)
                    {
                        ViewBag.IsVerified = true;
                    }
                    else
                    {
                        ViewBag.IsVerified = false;
                    }
                    ViewBag.Project = newCustomers.Site;
                    ViewBag.ProspectId = newCustomers.ProspectKey;
                    ViewBag.MobileNo = newCustomers.MobileNumber;
                }
                else
                {
                    return HttpNotFound();
                }
            }
            else
            {
                return HttpNotFound();
            }
            return View();
        }

     
    }
}