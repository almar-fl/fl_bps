using ForestLake.BPS.Repository.Implementation;
using ForestLake.BPS.Repository.Interface;
using ForestLake.BPS.Web.Controllers;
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
using System.Net;
using System.Linq;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;
using System.Web.Http;
using System.Web;
using System.Net.NetworkInformation;

namespace ForestLake.BPS.Web.APIs
{
    public class AdministrationController : ApiController
    {
        private readonly IAppConfigRepository _appConfigRepository;
        private readonly Repository.Interface.IRoleRepository _roleRepository;
        private readonly IReferenceRepository _referenceRepository;
        private readonly IReferenceTypeRepository _referenceTypeRepository;
        private readonly IHOUserRepository _houserRepository;
        private readonly IAppModuleRepository _appmoduleRepository;
        private readonly IRoleAccessRepository _roleaccessRepository;
        private readonly IIntermentAppointmentRepository _intermentAppointmentRepository;
        private readonly IEmailConfigRepository _emailConfigRepository;
        private readonly IProjectClassificationRepository _projectClassificationRepository;
        private readonly ISocialMediaAccountRepository _socialMediaAccountRepository;
        private readonly ITempLotBookingRepository _tempLotBookingRepository;
        private readonly ITempLotTransactionRepository _tempLotTransactionRepository;
        private readonly IUserRoleRepository _userRoleRepository;
        private readonly ICustomerRepository _customerRepository;
        private readonly IUserRepository _userRepository;
        private readonly IPaymentTransactionRepository _paymentTransactionRepository;
        private readonly IGlobalAgentRepository _globalAgentRepository;
        private readonly ILotBookingLogsRepository _lotBookingLogsRepository;


        public AdministrationController()
        {
            AppDbContext context = new AppDbContext();
            _appConfigRepository = new AppConfigRepository(context);
            _roleRepository = new RoleRepository(context);
            _referenceRepository = new ReferenceRepository(context);
            _referenceTypeRepository = new ReferenceTypeRepository(context);
            _houserRepository = new HOUserRepository(context);
            _appmoduleRepository = new AppModuleRepository(context);
            _roleaccessRepository = new RoleAccessRepository(context);
            _intermentAppointmentRepository = new IntermentAppointmentRepository(context);
            _emailConfigRepository = new EmailConfigRepository(context);
            _projectClassificationRepository = new ProjectClassificationRepository(context);
            _socialMediaAccountRepository = new SocialMediaAccountRepository(context);
            _tempLotBookingRepository = new TempLotBookingRepository(context);
            _tempLotTransactionRepository = new TempLotTransactionRepository(context);
            _userRoleRepository = new UserRoleRepository(context);
            _customerRepository = new CustomerRepository(context);
            _userRepository = new UserRepository(context);
            _paymentTransactionRepository = new PaymentTransactionRepository(context);
            _globalAgentRepository = new GlobalAgentRepository(context);
            _lotBookingLogsRepository = new LotBookingLogsRepository(context);
        }

        #region AppConfig
        [System.Web.Http.HttpPost]
        public AppConfigTableSearchModel GetAppConfigListTable([FromBody] DataFilterModel filter)
        {
            AppConfigTableSearchModel result = new AppConfigTableSearchModel();

            List<AppConfig> model = _appConfigRepository.GetAll().ToList();

            if (model.Any() && filter.SearchTerm.IsSomething())
            {
                filter.SearchTerm = filter.SearchTerm.ToLower();

                model = model.Where(t => t.Code.ToLower().Contains(filter.SearchTerm)
                || t.Name.ToLower().Contains(filter.SearchTerm)).ToList();
            }

            result.TotalRows = model.Count();
            result.PageIndex = filter.PageIndex;

            result.Data = model.Skip(filter.PageIndex * filter.NumberOfRows).Take(filter.NumberOfRows).Select(t => new TableRetrievalAppConfigTableViewModel(t)).ToList();

            return result;
        }

        public MessageResponse CreateAppConfig([FromBody]AppConfig model)
        {
            MessageResponse result = new MessageResponse();

            try
            {

                result = _appConfigRepository.Create(model);
            }
            catch (Exception ex)
            {
                result.Messages.Add(ex.Message);
            }

            return result;
        }

        public MessageResponse UpdateAppConfig([FromBody]AppConfig model)
        {
            MessageResponse result = new MessageResponse();

            try
            {
                AppConfig data = _appConfigRepository.GetById(model.Id);
                if (data.IsSomething())
                {
                    data.Name = model.Name;
                    data.Code = model.Code;
                    data.Value = model.Value;

                    result = _appConfigRepository.Update(data);
                }
                else
                {
                    result.Messages.Add("Configuration was not found in the database");
                }
            }
            catch (Exception ex)
            {
                result.Messages.Add(ex.Message);

            }

            return result;
        }

        public AppConfig GetAppConfigByCode(String code)
        {
            return _appConfigRepository.GetCode(code);
        }

        public AppConfig GetAppConfigById(int id)
        {
            return _appConfigRepository.GetById(id);
        }

        public List<AppConfig> GetAppConfigList()
        {
            return _appConfigRepository.GetAll().ToList();
        }



        #endregion

        #region Interment Approval

        [HttpPost]
        public IntermentAppointmentTableSearchModel GetIntermentApprovalsTable([FromBody] DataFilterModel filter)
        {
            IntermentAppointmentTableSearchModel result = new IntermentAppointmentTableSearchModel();

            IQueryable<IntermentAppointment> model = _intermentAppointmentRepository.GetAppointmentsBy(filter.StatusCode).AsQueryable();

            if (model.Any() && filter.SearchTerm.IsSomething())
            {
                filter.SearchTerm = filter.SearchTerm.ToLower();

                model = model.Where(t => t.ReferenceNo.ToLower().Contains(filter.SearchTerm)
                || t.PANo.ToLower().Contains(filter.SearchTerm)
                || t.LotDescription.ToLower().Contains(filter.SearchTerm)
                || t.DateOfAppointment.ToString("MM/dd/yyyy").Contains(filter.SearchTerm));
            }

            model = model.OrderByDescending(t => t.DateOfAppointment);
            result.TotalRows = model.Count();
            result.PageIndex = filter.PageIndex;

            result.Data = model.ToList().Skip(filter.PageIndex * filter.NumberOfRows).Take(filter.NumberOfRows).Select(t => new TableRetrievalIntermentAppointmentTableViewModel(t)).ToList();

            return result;
        }

        public MessageResponse ChangeIntermentAppointmentStatus([FromBody] ChangeStatusViewModel model)
        {
            MessageResponse result = new MessageResponse();

            IntermentAppointment appointment = _intermentAppointmentRepository.GetById(model.Id);

            if (appointment.IsSomething())
            {
                var statusName = string.Empty;
                if (model.StatusAction == "Approve")
                {
                    Reference status = _referenceRepository.GetByReferenceCode("INTERMENT_STATUS_APPROVED");
                    appointment.StatusId = status.Id;
                    statusName = status.Name;
                }
                else if (model.StatusAction == "Cancel")
                {
                    Reference status = _referenceRepository.GetByReferenceCode("INTERMENT_STATUS_CANCELLED");
                    appointment.StatusId = status.Id;
                    statusName = status.Name;
                }
                else if (model.StatusAction == "Done")
                {
                    Reference status = _referenceRepository.GetByReferenceCode("INTERMENT_STATUS_DONE");
                    appointment.StatusId = status.Id;
                    statusName = status.Name;
                }

                result = _intermentAppointmentRepository.Update(appointment);

                if (result.IsSuccessful)
                {
                    result.Messages = new List<string>();
                    result.Messages.Add(String.Format("Appointment was successfully {0}.", statusName));
                }
            }

            return result;
        }
        #endregion

        #region Reference
        [System.Web.Http.HttpPost]
        public ReferenceTableSearchModel GetReferenceListTable([FromBody] DataFilterModel filter)
        {
            ReferenceTableSearchModel result = new ReferenceTableSearchModel();

            List<Reference> model = _referenceRepository.GetAll().ToList();

            if (model.Any() && filter.SearchTerm.IsSomething())
            {
                filter.SearchTerm = filter.SearchTerm.ToLower();

                model = model.Where(t => t.Code.ToLower().Contains(filter.SearchTerm)
                || t.Name.ToLower().Contains(filter.SearchTerm)).ToList();
            }

            result.TotalRows = model.Count();
            result.PageIndex = filter.PageIndex;

            result.Data = model.Skip(filter.PageIndex * filter.NumberOfRows).Take(filter.NumberOfRows).Select(t => new TableRetrievalReferenceTableViewModel(t)).ToList();

            return result;
        }
        public Reference GetByReferenceId(int id)
        {
            return _referenceRepository.GetById(id);
        }

        public List<Reference> GetListReference()
        {
            return _referenceRepository.GetAll().ToList();
        }

        public List<Reference> GetReferenceByReferenceType(string referenceTypeCode)
        {
            return _referenceRepository.GetByReferenceTypeCode(referenceTypeCode).ToList();
        }

        public MessageResponse CreateReference([FromBody] Reference model)
        {
            MessageResponse result = new MessageResponse();

            Reference reference = _referenceRepository.GetByReferenceCode(model.Code);

            if (reference.IsSomething())
            {
                result.IsSuccessful = false;
                result.Messages.Add("Record already exists.");
                return result;
            }

            result = _referenceRepository.Create(model);

            return result;
        }

        public MessageResponse EditReference([FromBody] Reference model)
        {
            MessageResponse result = new MessageResponse();

            Reference data = _referenceRepository.GetById(model.Id);

            if (data.IsSomething())
            {
                if (data.Code == model.Code && data.Id != model.Id)
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Reference already exists");
                    return result;
                }


                data.Code = model.Code;
                data.Name = model.Name;
                data.ReferenceTypeId = model.ReferenceTypeId;

                result = _referenceRepository.Update(data);
            }
            else
            {
                result.Messages.Add("Record was not found in the database");
            }



            return result;
        }

        #endregion

        #region Reference Type
        [System.Web.Http.HttpPost]
        public ReferenceTypeTableSearchModel GetReferenceTypeListTable([FromBody] DataFilterModel filter)
        {
            ReferenceTypeTableSearchModel result = new ReferenceTypeTableSearchModel();

            List<ReferenceType> model = _referenceTypeRepository.GetAll().ToList();

            if (model.Any() && filter.SearchTerm.IsSomething())
            {
                filter.SearchTerm = filter.SearchTerm.ToLower();

                model = model.Where(t => t.Code.ToLower().Contains(filter.SearchTerm)
                || t.Name.ToLower().Contains(filter.SearchTerm)).ToList();
            }

            result.TotalRows = model.Count();
            result.PageIndex = filter.PageIndex;

            result.Data = model.Skip(filter.PageIndex * filter.NumberOfRows).Take(filter.NumberOfRows).Select(t => new TableRetrievalReferenceTypeTableViewModel(t)).ToList();

            return result;
        }
        public ReferenceType GetByReferenceTypeId(int id)
        {
            return _referenceTypeRepository.GetById(id);
        }

        public List<ReferenceType> GetListReferenceType()
        {
            return _referenceTypeRepository.GetAll().ToList();
        }

        public MessageResponse CreateReferenceType([FromBody] ReferenceType model)
        {
            MessageResponse result = new MessageResponse();

            result = _referenceTypeRepository.Create(model);

            return result;
        }

        public MessageResponse EditReferenceType([FromBody] ReferenceType model)
        {
            MessageResponse result = new MessageResponse();

            ReferenceType data = _referenceTypeRepository.GetById(model.Id);

            if (data.IsSomething())
            {
                data.Code = model.Code;
                data.Name = model.Name;

                result = _referenceTypeRepository.Update(data);
            }
            else
            {
                result.Messages.Add("Record was not found in the database");
            }



            return result;
        }

        #endregion

        #region Role
        [System.Web.Http.HttpPost]
        public RoleTableSearchModel GetRoleListTable([FromBody] DataFilterModel filter)
        {
            RoleTableSearchModel result = new RoleTableSearchModel();

            List<Role> model = _roleRepository.GetAll().ToList();

            if (model.Any() && filter.SearchTerm.IsSomething())
            {
                filter.SearchTerm = filter.SearchTerm.ToLower();

                model = model.Where(t => t.Code.ToLower().Contains(filter.SearchTerm)
                || t.Name.ToLower().Contains(filter.SearchTerm)).ToList();
            }

            result.TotalRows = model.Count();
            result.PageIndex = filter.PageIndex;

            result.Data = model.Skip(filter.PageIndex * filter.NumberOfRows).Take(filter.NumberOfRows).Select(t => new TableRetrievalRoleTableViewModel(t)).ToList();

            return result;
        }
        public Role GetByRoleId(int id)
        {
            return _roleRepository.GetById(id);
        }

        public List<Role> GetListRole()
        {
            return _roleRepository.GetAll().ToList();
        }

        public MessageResponse CreateRole([FromBody] Role model)
        {
            MessageResponse result = new MessageResponse();

            Role role = _roleRepository.GetByCode(model.Code);

            if (role.IsSomething())
            {
                result.IsSuccessful = false;
                result.Messages.Add("Record already exists.");
                return result;
            }

            result = _roleRepository.Create(model);

            return result;
        }

        public MessageResponse EditRole([FromBody] Role model)
        {
            MessageResponse result = new MessageResponse();

            Role data = _roleRepository.GetById(model.Id);

            if (data.IsSomething())
            {
                if (data.Code == model.Code && data.Id != model.Id)
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Role already exists");
                    return result;
                }


                data.Code = model.Code;
                data.Name = model.Name;
                data.Description = model.Description;
                data.IsActive = model.IsActive;

                result = _roleRepository.Update(data);
            }
            else
            {
                result.Messages.Add("Record was not found in the database");
            }



            return result;
        }

        #endregion

        #region HOUser

        public async Task<HOUserViewModel> GetByHOUserId(int id)
        {
            HOUserViewModel result = new HOUserViewModel();

            HOUser hOUser = _houserRepository.GetById(id);

            if (hOUser.IsSomething())
            {
                result = new HOUserViewModel(hOUser);

                String projectURL = "api/Reference/GetProjectsForMasterFile";
                List<PMSProject> pMSProjects = await APIHandler.GetPMSList<PMSProject>(projectURL);

                List<String> selectedProjects = result.ProjectCodes.IsSomething() ? result.ProjectCodes.Split(',').ToList() : new List<String>();

                foreach (var item in pMSProjects.Where(t => t.Code != "-"))
                {
                    result.ListProjects.Add(new PMSProjectSelection()
                    {
                        Code = item.Code,
                        IsChecked = selectedProjects.Contains(item.Code)
                    });
                }
            }


            return result;
        }
        [HttpGet]
        public MessageResponse ResetPasswordHOUser(int id)
        {
            MessageResponse result = new MessageResponse();

            try
            {
                HOUser hOUser = _houserRepository.GetById(id);

                String password = HashUtility.GenerateHash();
                hOUser.PasswordHash = Cryptography.GetMd5Hash(String.Concat(Cryptography.Encrypt(hOUser.Id.ToString(), true), Cryptography.Encrypt(password, true))); ;
                result = _houserRepository.Update(hOUser);

                String subject = "MyForestLake Customer Portal Reset Password";
                String message = String.Format("Your new password is <b style='color:#c8b12f;'>{0}</b>", password);
                List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                EmailSender.SendMail(message, subject, hOUser.EmailAddress, attachments);

                result.IsSuccessful = true;
            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                LogUtility.WriteLog(LogUtility.Types.Exception, "Head Office User Reset Password", ex.Message);
            }

            return result;
        }

        public List<HOUser> GetListHOUser()
        {
            return _houserRepository.GetAll().ToList();
        }

        public MessageResponse CreateHOUser([FromBody] HOUser model)
        {
            MessageResponse result = new MessageResponse();

            MessageResponse validationResult = _houserRepository.ValidateUser(model);

            if (validationResult.IsSuccessful)
            {
                String password = HashUtility.GenerateHash();
                result = _houserRepository.Create(model);

                if (result.IsSuccessful)
                {
                    HOUser user = _houserRepository.GetById(result.Id);

                    if (user.IsSomething())
                    {

                        user.PasswordHash = Cryptography.GetMd5Hash(String.Concat(Cryptography.Encrypt(result.Id.ToString(), true), Cryptography.Encrypt(password, true)));
                        _houserRepository.Update(user);

                        String message = String.Format("<html><b>Hi {0},</b> <br/><br/> Your account was successfuly created in ForestLake Customer Portal Admin. <br/><br/>  Below is your credentials: <br/> Username: <b>{1}</b> <br/> Password: <b>{2}</b> </html>", String.Format("{0} {1} {2}", model.FirstName, model.MiddleName, model.LastName), model.Username, password);
                        String emailTo = model.EmailAddress;
                        String emailSubject = "myForestLake Admin Account";
                        List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();

                        EmailSender.SendMail(message, emailSubject, emailTo, attachments);
                    }

                }
            }
            else
            {
                result = validationResult;
            }

            return result;
        }

        public MessageResponse EditHOUser([FromBody] HOUser model)
        {
            MessageResponse result = new MessageResponse();

            HOUser data = _houserRepository.GetById(model.Id);

            if (data.IsSomething())
            {
                data.FirstName = model.FirstName;
                data.MiddleName = model.MiddleName;
                data.LastName = model.LastName;
                data.EmailAddress = model.EmailAddress;
                data.IsActive = model.IsActive;
                //data.ProjectCodes = model.ProjectCodes;

                String newPassword = Cryptography.GetMd5Hash(String.Concat(Cryptography.Encrypt(data.Id.ToString(), true), Cryptography.Encrypt(model.PasswordHash, true)));
                if (model.PasswordHash.IsSomething() && data.PasswordHash != newPassword)
                {
                    data.PasswordHash = newPassword;

                }


                result = _houserRepository.Update(data);
            }
            else
            {
                result.Messages.Add("Record was not found in the database");
            }
            return result;
        }

        public MessageResponse ChangePasswordHO([FromBody] HOUserCredentialViewModel model)
        {
            MessageResponse result = new MessageResponse();

            HOUser user = _houserRepository.GetById(AdminWebAuthObject.AdministrationAuthenticatedUser.UI);

            if (user.IsSomething())
            {
                Boolean isValid = true;
                String passwordHash = Cryptography.GetMd5Hash(String.Concat(Cryptography.Encrypt(user.Id.ToString(), true), Cryptography.Encrypt(model.CurrentPassword, true)));

                if (AdminWebAuthObject.AdministrationAuthenticatedUser.FL && passwordHash != user.PasswordHash)
                {
                    isValid = false;
                    result.Messages.Add("Current password did not match to your password in our records.");
                }

                if (model.ConfirmPassword != model.Password)
                {
                    isValid = false;
                    result.Messages.Add("Confirm password and new password did not match.");
                }

                if (isValid)
                {
                    result.Messages = new List<string>();
                    String newPassword = Cryptography.GetMd5Hash(String.Concat(Cryptography.Encrypt(user.Id.ToString(), true), Cryptography.Encrypt(model.Password, true)));
                    user.PasswordHash = newPassword;
                    user.IsFirstLogin = false;

                    result = _houserRepository.Update(user);

                    if (result.IsSuccessful)
                    {
                        String message = String.Format("<html><b>Hi {0},</b> <br/><br/> Your password was successfuly changed in ForestLake Customer Portal Admin. <br/> Below is your new password: <br/> Password: <b>{1}</b> </html>", String.Format("{0} {1} {2}", user.FirstName, user.MiddleName, user.LastName), model.Password);
                        String emailTo = user.EmailAddress;
                        String emailSubject = "myForestLake Admin Account Password Change";
                        List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();

                        EmailSender.SendMail(message, emailSubject, emailTo, attachments);
                    }
                }
            }

            return result;
        }

        public HOUserRoleViewModel GetHOUserRole(int userId)
        {
            HOUserRoleViewModel result = new HOUserRoleViewModel();

            HOUser user = _houserRepository.GetById(userId);

            if (user.IsSomething())
            {
                user.UserRoles = user.UserRoles.Where(t => !t.IsDeleted).ToList();

                result = new HOUserRoleViewModel(user);
                result.Roles = GetListRole();
            }

            return result;
        }

        public MessageResponse AddUserRole(AddHOUserRoleViewModel model)
        {
            MessageResponse result = new MessageResponse();

            if (model.UserRoles.IsSomething() && model.UserRoles.Any())
            {
                result = _userRoleRepository.SaveAll(model.UserRoles.ToList());
            }


            return result;
        }

        public List<String> GetUserProjects()
        {
            List<String> result = new List<string>();

            try
            {
                HOUser hOUser = _houserRepository.GetById(AdminWebAuthObject.AdministrationAuthenticatedUser.UI);

                if (hOUser.IsSomething())
                {
                    result = hOUser.ProjectCodes.Split(',').ToList();
                }
            }
            catch (Exception ex)
            {

            }

            return result;
        }

        #endregion

        #region App Module

        public AppModule GetByAppModuleId(int id)
        {
            return _appmoduleRepository.GetById(id);
        }

        public List<AppModule> GetListAppModule()
        {
            return _appmoduleRepository.GetAll()
                .ToList();
        }

        public List<AppModule> GetListAppModule(Boolean isParentIncluded)
        {
            var result = _appmoduleRepository.GetAll();
                
            if (!isParentIncluded)
            {
                result = result.Where(t => t.Path.IsSomething());
            }
            return result.ToList();
        }

        public List<AppModule> GetListParentAppModule()
        {
            return _appmoduleRepository.GetParentMenu()
                .ToList();
        }

        public MessageResponse CreateAppModule([FromBody] AppModule model)
        {
            MessageResponse result = new MessageResponse();

            result = _appmoduleRepository.Create(model);

            return result;
        }

        public MessageResponse EditAppModule([FromBody] AppModule model)
        {
            MessageResponse result = new MessageResponse();

            AppModule data = _appmoduleRepository.GetById(model.Id);

            if (data.IsSomething())
            {
                data.Name = model.Name;
                data.Bindings = model.Bindings;
                data.ParentMenuId = model.ParentMenuId;
                data.Path = model.Path;
                data.Description = model.Description;

                result = _appmoduleRepository.Update(data);
            }
            else
            {
                result.Messages.Add("Record was not found in the database");
            }



            return result;
        }

        #endregion

        #region Role Access

        public RoleAccessViewModel GetByRoleAccessId(int id)
        {
            RoleAccessViewModel result = new RoleAccessViewModel();

            RoleAccess roleAccess = _roleaccessRepository.GetById(id);
            if (roleAccess.IsSomething())
            {
                result = new RoleAccessViewModel(roleAccess);
            }

            return result;
        }

        public IEnumerable<RoleAccess> GetAllByRoleId(int id)
        {
            return _roleaccessRepository.GetAllByRoleId(id);
        }

        public List<RoleAccess> GetListRoleAccess(int id)
        {
            return _roleaccessRepository.GetAll().ToList();
        }

        public MessageResponse CreateRoleAccess([FromBody] RoleAccess model)
        {
            MessageResponse result = new MessageResponse();

            if (_roleaccessRepository.GetRoleAccessBy(model.RoleId, model.AppModuleId).IsSomething())
            {
                result.Messages.Add("Module already exists to this role.");
            }
            else
            {
                model.CreatedBy = AdminWebAuthObject.AdministrationAuthenticatedUser.UN;

                result = _roleaccessRepository.Create(model);
            }

            return result;
        }

        public MessageResponse EditRoleAccess([FromBody] RoleAccess model)
        {
            MessageResponse result = new MessageResponse();

            RoleAccess data = _roleaccessRepository.GetById(model.Id);

            if (data.IsSomething())
            {
                if (data.Id != model.Id)
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Role Access already exists");
                    return result;
                }


                data.RoleId = model.RoleId;
                data.AppModuleId = model.AppModuleId;
                data.Bindings = model.Bindings;
                data.LastModifiedBy = AdminWebAuthObject.AdministrationAuthenticatedUser.UN;

                result = _roleaccessRepository.Update(data);
            }
            else
            {
                result.Messages.Add("Record was not found in the database");
            }



            return result;
        }

        [HttpPost]
        public MessageResponse DeleteRoleAccess([FromBody] RoleAccess model)
        {
            MessageResponse result = new MessageResponse();

            RoleAccess roleAccess = _roleaccessRepository.GetById(model.Id);

            if (roleAccess.IsSomething())
            {
                roleAccess.LastModifiedBy = AdminWebAuthObject.AdministrationAuthenticatedUser.UN;

                List<RoleAccess> toDelete = new List<RoleAccess>();
                toDelete.Add(roleAccess);
                result = _roleaccessRepository.Delete(toDelete);
            }


            return result;
        }

        #endregion

        #region EmailConfig

        public EmailConfig GetByEmailConfigId(int id)
        {
            return _emailConfigRepository.GetById(id);
        }

        public List<EmailConfig> GetListEmailConfig()
        {
            return _emailConfigRepository.GetAll().ToList();
        }
        public MessageResponse CreateEmailConfig([FromBody] EmailConfig model)
        {
            MessageResponse result = new MessageResponse();

            EmailConfig emailconfig = _emailConfigRepository.GetById(model.Id);

            if (emailconfig.IsSomething())
            {
                result.IsSuccessful = false;
                result.Messages.Add("Record already exists.");
                return result;
            }

            result = _emailConfigRepository.Create(model);

            return result;
        }

        public MessageResponse EditEmailConfig([FromBody] EmailConfig model)
        {
            MessageResponse result = new MessageResponse();

            EmailConfig data = _emailConfigRepository.GetById(model.Id);

            if (data.IsSomething())
            {
                if (data.Email == model.Email && data.Id != model.Id)
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Email Configuration already exists");
                    return result;
                }


                data.Email = model.Email;
                data.EmailTypeId = model.EmailTypeId;
                data.ProjectCode = model.ProjectCode;

                result = _emailConfigRepository.Update(data);
            }
            else
            {
                result.Messages.Add("Record was not found in the database");
            }



            return result;
        }

        #endregion

        #region Statement Of Account Approval

        [HttpPost]
        public StatementOfAccountApprovalSearchModel GetListStatementOfAccountPaymentApprovalTable([FromBody] DataFilterModel filter)
        {
            StatementOfAccountApprovalSearchModel result = new StatementOfAccountApprovalSearchModel();

            List<PaymentTransaction> model = _paymentTransactionRepository.GetStatementOfAccountApprovals(filter.Project).ToList();

            if (model.Any() && filter.SearchTerm.IsSomething())
            {
                filter.SearchTerm = filter.SearchTerm.ToLower();

                model = model.Where(t => t.OrderRef.ToLower().Contains(filter.SearchTerm)
                || t.PurchaseAgreementNumber.ToLower().Contains(filter.SearchTerm)).ToList();
            }

            result.TotalRows = model.Count();
            result.PageIndex = filter.PageIndex;

            result.Data = model.Skip(filter.PageIndex * filter.NumberOfRows).Take(filter.NumberOfRows).Select(t => new TableRetrievalStatementOfAccountApprovalTableViewModel(t)).ToList();

            return result;
        }

        [HttpGet]
        public async Task<MessageResponse> ApproveStatementOfAccountPayment(String orderRef)
        {
            MessageResponse result = new MessageResponse();

            PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(orderRef);
            if (paymentTransaction.IsSomething())
            {
                DataFeedHandling("0", paymentTransaction, false);

                Customer customer = _customerRepository.GetByUsername(paymentTransaction.CreatedBy);
                if (customer.IsSomething())
                {
                    String emailTo = customer.EmailAddress;
                    String emailSubject = "MyForestLake Customer Portal Notification";
                    string Htmlbody = EmailSender.soaEmailBody(customer.FullName, paymentTransaction.LastModifiedDate, paymentTransaction.PurchaseAgreementNumber, paymentTransaction.OrderRef, paymentTransaction.Amount.ToString("#,##.00"));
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

                    result.IsSuccessful = true;
                    result.Messages.Add(String.Format("You have successfully approved Statement Of Account payment with reference no: {0}", orderRef));
                }
                else
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Data was not found in our database. Please contact system administrator immediately.");
                }
            }

            return result;
        }

        [HttpGet]
        public async Task<MessageResponse> CancelStatementOfAccountPayment(String ReferenceNo)
        {
            MessageResponse result = new MessageResponse();

            PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(ReferenceNo);
            if (paymentTransaction.IsSomething())
            {
                DataFeedHandling("1", paymentTransaction, true);

                Customer customer = _customerRepository.GetByUsername(paymentTransaction.CreatedBy);
                if (customer.IsSomething())
                {
                    #region SEND EMAIL
                    String message = String.Format("<html>Hi <b>{0} {1} {2}</b>, <br/><br/> We're sorry to inform you that your statement of account payment on Purchase Agreement Number: <b>{3}</b> with Reference no: <b>{4}</b> has been cancelled. </html>", customer.FirstName, customer.MiddleName, customer.LastName, paymentTransaction.PurchaseAgreementNumber, ReferenceNo);
                    String emailTo = customer.EmailAddress;
                    String emailSubject = "MyForestLake Customer Portal Notification";
                    List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();

                    EmailSender.SendMail(message, emailSubject, emailTo, attachments);
                    #endregion

                    await SMSUtility.Send(new SMSParam()
                    {
                        TemplateCode = "SMS_CANCELLED_SOA_PAYMENT",
                        Amount = paymentTransaction.Amount.ToString("#,##.00"),
                        PANo = paymentTransaction.PurchaseAgreementNumber.IsSomething() ? paymentTransaction.PurchaseAgreementNumber : String.Empty,
                        MobileNumber = customer.MobileNumber,
                        CustomerName = customer.FirstName,
                        UserId = customer.UserId,
                        ReferenceNo = paymentTransaction.OrderRef
                    });
                }

                result.IsSuccessful = true;
                result.Messages.Add(String.Format("You have successfully cancelled Statement Of Account payment with reference no: {0}", ReferenceNo));
            }
            else
            {
                result.IsSuccessful = false ;
                result.Messages.Add(String.Format("Data was not found in our database. Please contact system administrator immediately.", ReferenceNo));
            }

            return result;
        }
        private void DataFeedHandling(String statusCode, PaymentTransaction paymentTransaction, bool isCancelled)
        {
            paymentTransaction.Status = statusCode;
            Reference paymentCategory = _referenceRepository.GetByReferenceCode("PAYMENT_CATEGORY_SALES");
            paymentTransaction.PaymentCategoryId = paymentCategory.Id;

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

        #endregion

        #region Lot Booking Payment Approval

        [HttpPost]
        public async Task<LotBookingApprovalSearchModel> GetListLotBookingPaymentApprovalTable([FromBody] DataFilterModel filter)
        {
            LotBookingApprovalSearchModel result = new LotBookingApprovalSearchModel();

            List<TempLotBooking> model = _tempLotBookingRepository.GetPaymentApprovals(filter.Project).ToList();

            String lotUrl = String.Format("api/Reference/GetLotByRemarks?Remarks={0}&projectCode={1}", "Reserved on Customer Portal", filter.Project);
            List<LotViewModel> lot = await APIHandler.GetPMSList<LotViewModel>(lotUrl);

            var list = model.Select(t => new TableRetrievalLotBookingApprovalTableViewModel(t, lot)).ToList();

            if (list.Any() && filter.SearchTerm.IsSomething())
            {
                filter.SearchTerm = filter.SearchTerm.ToLower();

                list = list.Where(t => t.ReferenceNo.ToLower().Contains(filter.SearchTerm)
                || t.CustomerName.ToLower().Contains(filter.SearchTerm)
                || t.Lot.ToLower().Contains(filter.SearchTerm)).ToList();
            }

            result.TotalRows = model.Count();
            result.PageIndex = filter.PageIndex;

            result.Data = list.Skip(filter.PageIndex * filter.NumberOfRows).Take(filter.NumberOfRows).OrderByDescending(t => t.CreatedDate).ToList();

            return result;
        }

        [HttpGet]
        public MessageResponse CheckLotApprovalExpiredTransactions(String projectCode)
        {
            MessageResponse result = new MessageResponse();
            try
            {
                List<TempLotBooking> tempLotBookings = _tempLotBookingRepository.GetPaymentApprovals(projectCode).ToList();

                foreach (var item in tempLotBookings)
                {
                    String LotIdKey = item.LotId + "_" + item.LotKey;
                    PendingTransactionViewModel tempLotTransactionExpirationDate = _tempLotTransactionRepository.GetExpirationDate(LotIdKey, item.CustomerId);

                    if (tempLotTransactionExpirationDate.ExpirationDate <= DateTime.Now)
                    {
                        TempLotBooking tempLotBooking = _tempLotBookingRepository.GetById(item.Id);
                        tempLotBooking.IsDeleted = true;
                        tempLotBooking.Remarks = "Cancelled Lot Booking Payment Approval";
                        result = _tempLotBookingRepository.Update(tempLotBooking);
                        result.Count++;
                    }
                }
                result.IsSuccessful = true;
                result.Messages.Add(String.Format("You have successfully cancelled {0} expired transactions.", result.Count));
            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                LogUtility.WriteLog(LogUtility.Types.Exception, "Check Lot Approval Transaction", ex.Message);
            }

            return result;
        }

        [HttpGet]
        public User GetCustomerID(int LotBookingId)
        {
            TempLotBooking tempLotBooking = _tempLotBookingRepository.GetById(LotBookingId);
            User user = _userRepository.GetById(tempLotBooking.Customer.Id);
            return user;
        }

        [HttpGet]
        public MessageResponse ChangeCollector(String CollectorIdKey, int LotBookingId)
        {
            MessageResponse result = new MessageResponse();
            string[] Collector = CollectorIdKey.Split('_');

            Guid CollectorId = Guid.Parse(Collector[0]);
            String Collectorkey = Collector[1];

            TempLotBooking tempLotBooking = _tempLotBookingRepository.GetById(LotBookingId);
            if (tempLotBooking.IsSomething())
            {
                tempLotBooking.CollectorId = CollectorId;
                tempLotBooking.CollectorKey = Collectorkey;
                result = _tempLotBookingRepository.Update(tempLotBooking);
                result.Messages.Add(String.Format("You have successfully changed the collector."));
            }

            return result;
        }

        [HttpGet]
        public MessageResponse GetDefaultCollector(int LotBookingId)
        {
            MessageResponse result = new MessageResponse();

            TempLotBooking tempLotBooking = _tempLotBookingRepository.GetById(LotBookingId);
            if (tempLotBooking.IsSomething())
            {
                result.CollectorId = tempLotBooking.CollectorId;
                result.CollectorKey = tempLotBooking.CollectorKey;
            }

            return result;
        }

        [HttpGet]
        public TempLotBooking GetTempLotBooking(int LotBookingId)
        {
            TempLotBooking tempLotBooking = _tempLotBookingRepository.GetById(LotBookingId);
            return tempLotBooking;
        }

        [HttpGet]
        public MessageResponse UpdateAgentLotBooking(Guid AgentId, string AgentKey, int LotBookingId)
        {
            MessageResponse result = new MessageResponse();

            TempLotBooking tempLotBooking = _tempLotBookingRepository.GetById(LotBookingId);
            tempLotBooking.AgentId = AgentId;
            tempLotBooking.AgentKey = AgentKey;
            result = _tempLotBookingRepository.Update(tempLotBooking);

            return result;
        }

        [HttpGet]
        public MessageResponse ExtendLotPayment(int LotBookingId)
        {
            MessageResponse result = new MessageResponse();

            TempLotBooking tempLotBooking = _tempLotBookingRepository.GetById(LotBookingId);
            if (tempLotBooking.IsSomething())
            {
                //Create Lot Booking Logs
                HttpRequestBase baseRequest = ((HttpContextWrapper)Request.Properties["MS_HttpContext"]).Request as HttpRequestBase;
                HttpBrowserCapabilitiesBase browser = baseRequest.Browser;
                string browserUsed = browser.Browser + " " + browser.Version;

                LotBookingLogs lotBookingLogs = new LotBookingLogs()
                {
                    LotId = tempLotBooking.LotId.ToString(),
                    LotKey = tempLotBooking.LotKey,
                    ProjectCode = tempLotBooking.ProjectCode,
                    Subject = "Customer Portal Lot Booking Approval",
                    Detail = "The lot: " + tempLotBooking.LotId + "_" + tempLotBooking.LotKey + " has been extended by admin user: " + AdminWebAuthObject.AdministrationAuthenticatedUser.UN,
                    Browser = browserUsed,
                    Device = "Desktop",
                    HostName = Dns.GetHostName(),
                    IpAddress = Dns.GetHostByName(Dns.GetHostName()).AddressList[0].ToString(),
                    MacAddress = (
                        from nic in NetworkInterface.GetAllNetworkInterfaces()
                        where nic.OperationalStatus == OperationalStatus.Up
                        select nic.GetPhysicalAddress().ToString()
                    ).FirstOrDefault(),
                    TempLotBookingId = tempLotBooking.Id,
                    CreatedBy = AdminWebAuthObject.AdministrationAuthenticatedUser.UN,
                    IsSuccess = true,
                };

                _lotBookingLogsRepository.Create(lotBookingLogs);


                tempLotBooking.IsExtended = true;
                tempLotBooking.ExpirationDate = tempLotBooking.ExpirationDate.AddMinutes(5);
                tempLotBooking.Remarks = "Pay at the Office Payment";
                result = _tempLotBookingRepository.Update(tempLotBooking);
                result.Messages.Add(String.Format("You have successfully extended lot booking with reference no {0}.", tempLotBooking.ReferenceNo));


                TempLotTransaction tempLotTransaction = _tempLotTransactionRepository.GetTempTransactionByTempLotBookingId(LotBookingId);
                if (tempLotTransaction.IsSomething())
                {
                    tempLotTransaction.ExpirationDate = tempLotBooking.ExpirationDate;
                    result = _tempLotTransactionRepository.Update(tempLotTransaction);
                    result.Messages.Add(String.Format("You have successfully extended lot booking with reference no {0}.", tempLotBooking.ReferenceNo));
                }
                else
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("No lot transaction was found in our records. Please contact your system administrator.");
                }
            }
            else
            {
                result.IsSuccessful = false;
                result.Messages.Add("No lot booking was found in our records. Please contact your system administrator.");
            }

            return result;
        }
        [HttpGet]
        public async Task<MessageResponse> CancelLotPayment(String ReferenceNo, String LotDescription, String TempLotBookingId)
        {
            MessageResponse result = new MessageResponse();
            TempLotBooking tempLotBooking = new TempLotBooking();

            if (TempLotBookingId.IsSomething())
            {
                tempLotBooking = _tempLotBookingRepository.GetById(Convert.ToInt32(TempLotBookingId));
            }
            else
            {
                tempLotBooking = _tempLotBookingRepository.GetByReferenceCode(ReferenceNo);
            }

            String LotIdKey = tempLotBooking.LotId + "_" + tempLotBooking.LotKey;
            String url = String.Format("api/Reference/GetLot?Id={0}&projectCode={1}", LotIdKey, tempLotBooking.ProjectCode);
            var Lot = await APIHandler.GetPMSItem<LotViewModel>(url);

            PendingTransactionViewModel expiredTempLotTransaction = _tempLotTransactionRepository.GetExpirationDate(LotIdKey, tempLotBooking.CustomerId);

            if (expiredTempLotTransaction.IsSomething() && tempLotBooking.IsSomething())
            {
                //Create Lot Booking Logs
                HttpRequestBase baseRequest = ((HttpContextWrapper)Request.Properties["MS_HttpContext"]).Request as HttpRequestBase;
                HttpBrowserCapabilitiesBase browser = baseRequest.Browser;
                string browserUsed = browser.Browser + " " + browser.Version;

                LotBookingLogs lotBookingLogs = new LotBookingLogs()
                {
                    LotId = tempLotBooking.LotId.ToString(),
                    LotKey = tempLotBooking.LotKey,
                    ProjectCode = tempLotBooking.ProjectCode,
                    Subject = "Customer Portal Lot Booking Approval",
                    Detail = "The lot: " + tempLotBooking.LotId + "_" + tempLotBooking.LotKey + " has been cancelled by admin user: " + AdminWebAuthObject.AdministrationAuthenticatedUser.UN,
                    Browser = browserUsed,
                    Device = "Desktop",
                    HostName = Dns.GetHostName(),
                    IpAddress = Dns.GetHostByName(Dns.GetHostName()).AddressList[0].ToString(),
                    MacAddress = (
                        from nic in NetworkInterface.GetAllNetworkInterfaces()
                        where nic.OperationalStatus == OperationalStatus.Up
                        select nic.GetPhysicalAddress().ToString()
                    ).FirstOrDefault(),
                    TempLotBookingId = tempLotBooking.Id,
                    CreatedBy = AdminWebAuthObject.AdministrationAuthenticatedUser.UN,
                    IsSuccess = true,
                };

                _lotBookingLogsRepository.Create(lotBookingLogs);

                //Cancel Temp Lot Booking
                tempLotBooking.IsDeleted = true;
                tempLotBooking.Remarks = "Cancelled Lot Booking Payment Approval";
                tempLotBooking.ExpirationDate = DateTime.Now.AddMinutes(-1);
                _tempLotBookingRepository.Update(tempLotBooking);

                //Cancel Temp Lot Transaction
                TempLotTransaction tempLotTransaction = _tempLotTransactionRepository.GetById(expiredTempLotTransaction.Id);
                tempLotTransaction.ExpirationDate = tempLotBooking.ExpirationDate;
                tempLotTransaction.IsDeleted = true;
                _tempLotTransactionRepository.Update(tempLotTransaction);


                #region SEND EMAIL
                Customer customer = _customerRepository.GetByUsername(tempLotBooking.CreatedBy);
                String message = String.Format("<html>Hi <b>{0} {1} {2}</b>, <br/><br/> We're sorry to inform you that your lot booking with <b>{3}</b> with Reference no: <b>{4}</b> has been cancelled. </html>", customer.FirstName, customer.MiddleName, customer.LastName, Lot.LotDescription, tempLotBooking.ReferenceNo);
                String emailTo = customer.EmailAddress;
                String emailSubject = "MyForestLake Customer Portal Notification";
                List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();

                EmailSender.SendMail(message, emailSubject, emailTo, attachments);
                #endregion

                result.IsSuccessful = true;
                result.Messages.Add(String.Format("You have successfully cancelled transaction with reference no {0}.", tempLotBooking.ReferenceNo));
            }
            else
            {
                result.IsSuccessful = false;
                result.Messages.Add("Data was not found in our database. Please contact system administrator immediately.");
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
        public Customer GetCustomerUsingUsername(String Username)
        {
            Customer result = new Customer();
            result = _customerRepository.GetByUsername(Username);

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

        //[HttpGet]
        //public async Task<MessageResponse> ApproveLotPayment(int id)
        //{
        public async Task<MessageResponse> ApproveLotPayment()
        {
            MessageResponse result = new MessageResponse();

            var request = HttpContext.Current.Request;
            LotBookingApprovalViewModel lotBookingApproval = JsonConvert.DeserializeObject<LotBookingApprovalViewModel>(request["tempLotBooking"]);
            int[] LotBookingIds = lotBookingApproval.TempLotBookings;

            foreach (var item in LotBookingIds)
            {
                TempLotBooking tempLotBooking = _tempLotBookingRepository.GetById(item);
                PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByRefCode(tempLotBooking.ReferenceNo);

                String LotIdKey = tempLotBooking.LotId + "_" + tempLotBooking.LotKey;
                PendingTransactionViewModel tempLotTransaction = _tempLotTransactionRepository.GetExpirationDate(LotIdKey, tempLotBooking.CustomerId);

                if (tempLotTransaction.ExpirationDate >= DateTime.Now)
                {

                    if (tempLotBooking.IsSomething())
                    {
                        PaymentController paymentController = new PaymentController();
                        result = await paymentController.CreatePMSContract(tempLotBooking.ReferenceNo);

                        if (result.IsSuccessful)
                        {
                            //Update payment transaction
                            paymentTransaction.MerchantId = "OFFICE";
                            paymentTransaction.Status = "S";
                            paymentTransaction.Description = "Paid at the office";

                            Reference paymentCategory = _referenceRepository.GetByReferenceCode("PAYMENT_CATEGORY_SALES");
                            paymentTransaction.PaymentCategoryId = paymentCategory.Id;

                            //Update status of lot booking on portal
                            tempLotBooking.IsProcessed = true;
                            _tempLotBookingRepository.Update(tempLotBooking);

                            //Update the lot status from PSCloud
                            String updateLotStatusURL = "api/Reference/UpdateLotStatusOnline";
                            UpdateLotStatusModel updateLot = new UpdateLotStatusModel()
                            {
                                Id = tempLotBooking.LotId,
                                Key = tempLotBooking.LotKey,
                                ProjectCode = tempLotBooking.ProjectCode,
                                StatusCode = "LOT_STATUS_B",
                                Remarks = "Booked on Customer Portal and paid at the office"
                            };

                            updateLot = await APIHandler.PostToPMS<UpdateLotStatusModel>(updateLotStatusURL, updateLot);

                            if (updateLot.IsSuccess)
                            {
                                //Create Lot Booking Logs
                                HttpRequestBase baseRequest = ((HttpContextWrapper)Request.Properties["MS_HttpContext"]).Request as HttpRequestBase;
                                HttpBrowserCapabilitiesBase browser = baseRequest.Browser;
                                string browserUsed = browser.Browser + " " + browser.Version;

                                LotBookingLogs lotBookingLogs = new LotBookingLogs()
                                {
                                    LotId = tempLotBooking.LotId.ToString(),
                                    LotKey = tempLotBooking.LotKey,
                                    ProjectCode = tempLotBooking.ProjectCode,
                                    Subject = "Customer Portal Lot Booking Approval",
                                    Detail = "The lot: "+ tempLotBooking.LotId + "_" + tempLotBooking.LotKey + " has been booked by admin user: " + AdminWebAuthObject.AdministrationAuthenticatedUser.UN,
                                    Browser = browserUsed,
                                    Device = "Desktop",
                                    HostName = Dns.GetHostName(),
                                    IpAddress = Dns.GetHostByName(Dns.GetHostName()).AddressList[0].ToString(),
                                    MacAddress = (
                                        from nic in NetworkInterface.GetAllNetworkInterfaces()
                                        where nic.OperationalStatus == OperationalStatus.Up
                                        select nic.GetPhysicalAddress().ToString()
                                    ).FirstOrDefault(),
                                    TempLotBookingId = tempLotBooking.Id,
                                    CreatedBy = AdminWebAuthObject.AdministrationAuthenticatedUser.UN,
                                    IsSuccess = true,
                                };

                                _lotBookingLogsRepository.Create(lotBookingLogs);
                            }
                            else
                            {
                                result.Messages.Add("This lot is not available on PSCloud. Please contact your system administrator");
                                LogUtility.WriteLog(LogUtility.Types.Activity, "Customer Portal Lot Booking", "The lot with ID: " + tempLotBooking.Id + " and CompositeKey: " + tempLotBooking.LotKey + " has been failed to be booked on " + DateTime.Now + " due to the availability of the lot.");
                            }

                            await APIHandler.PostToPMS<UpdateLotStatusModel>(updateLotStatusURL, updateLot);

                            Customer customer = _customerRepository.GetByUsername(paymentTransaction.CreatedBy);
                            if (customer.IsSomething())
                            {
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
                                    string Htmlbody = EmailSender.LotPurchaseEmailBody(customer.FullName, paymentTransaction.LastModifiedDate, result.Code,
                                    paymentTransaction.OrderRef, "PHP " + paymentTransaction.Amount.ToString("#,##.00"),
                                    paymentPlan.Description);

                                    List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                                    await EmailSender.SendMailAsync(Htmlbody, emailSubject, emailTo, attachments);
                                }
                            }

                            result.IsSuccessful = true;
                            result.Messages = new List<string>();
                            result.Messages.Add(String.Format("You have succesfully created a contract in PSCloud with PA No {0}.", result.Code));
                        }
                    }
                    else
                    {
                        result.IsSuccessful = false;
                        result.Messages.Add("Lot Booking was not found.");
                    }
                }
                else
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("This transaction has already expired.");
                }
            }


            return result;
        }

        #endregion

        #region Reports

        #region Customer List Report

        public CustomerListReportFilter GetCustomerListReportFilter()
        {
            CustomerListReportFilter filters = new CustomerListReportFilter();
            filters.Projects = GetUserProjects();

            return filters;
        }

        [HttpGet]
        public MessageResponse GetGlobalAgentCount()
        {
            MessageResponse result = new MessageResponse();

            result.AgentCount = _appConfigRepository.GetGlobalAgentSeriesBy("GLOBAL_AGENT_SERIES");

            return result;
        }

        #endregion

        #region Online Payment Collection

        public OnlinePaymentCollectionFilter GetOnlinePaymentCollectionFilter()
        {
            OnlinePaymentCollectionFilter filters = new OnlinePaymentCollectionFilter();

            filters.Projects = GetUserProjects();
            filters.PaymentTypes = _referenceRepository.GetByReferenceTypeCode("PAYMENT_FROM").OrderBy(t => t.Name).ToList();
            filters.PaymentOptions = _referenceRepository.GetByReferenceTypeCode("PAYMENT_OPTIONS").OrderBy(t => t.Name).ToList();

            return filters;
        }

        #endregion

        #region Online Sales Report

        public OnlineSalesReportFilter GetOnlineSalesReportFilter()
        {
            OnlineSalesReportFilter filters = new OnlineSalesReportFilter();

            filters.Projects = GetUserProjects();

            return filters;
        }

        #endregion

        #endregion

        #region Project Classification        

        public ProjectClassification GetByProjectLandOwner(String projectCode, String landOwner)
        {
            return _projectClassificationRepository.GetByProjectLandOwner(projectCode, landOwner);
        }

        public List<ProjectClassification> GetListProjectClassification()
        {
            return _projectClassificationRepository.GetAll().ToList();
        }

        public ProjectClassification GetProjectClassificationById(int id)
        {
            return _projectClassificationRepository.GetById(id);
        }

        public async System.Threading.Tasks.Task<ProjectClassificationViewModel> GetProjectClassificationBy(int id)
        {
            ProjectClassificationViewModel result = null;

            ProjectClassification model = _projectClassificationRepository.GetById(id);

            if (model.IsSomething())
            {
                String landOwnerURL = String.Format("api/Reference/CP_GetLandOwners?projectCode={0}", model.ProjectCode);
                String projectURL = "api/Reference/GetProjectsForMasterFile";

                List<PMSProject> projects = await APIHandler.GetPMSList<PMSProject>(projectURL);
                List<LandOwner> landOwners = await APIHandler.GetPMSList<LandOwner>(landOwnerURL);

                result = new ProjectClassificationViewModel(model);

                if (projects.IsSomething() && projects.Any())
                {
                    result.Projects = projects;
                }

                if (landOwners.IsSomething() && landOwners.Any())
                {
                    result.LandOwners = landOwners;
                }
            }

            return result;
        }

        public List<ProjectClassification> GetProjectClassificationByProject(string projectCode)
        {
            return _projectClassificationRepository.GetByProjectCode(projectCode).ToList();
        }

        public MessageResponse CreateProjectClassification([FromBody] ProjectClassification model)
        {
            MessageResponse result = new MessageResponse();

            result = _projectClassificationRepository.Create(model);

            return result;
        }

        public MessageResponse EditProjectClassification([FromBody] ProjectClassification model)
        {
            MessageResponse result = new MessageResponse();

            ProjectClassification data = _projectClassificationRepository.GetById(model.Id);

            if (data.IsSomething())
            {
                data.ProjectCode = model.ProjectCode;
                data.LandOwnerIdKey = model.LandOwnerIdKey;
                data.IsSingle = model.IsSingle;
                data.GoogleMapURL = model.GoogleMapURL;
                data.Name = model.Name;

                result = _projectClassificationRepository.Update(data);
            }
            else
            {
                result.Messages.Add("Record was not found in the database");
            }
            return result;
        }

        #endregion

        #region Check PSCloud User
        [HttpPost]
        public async Task<MessageResponse> CheckPSCloudUser([FromBody]CheckPSCloudUserViewModel model)
        {
            MessageResponse result = new MessageResponse();

            try
            {
                if (model.MobileNo.IsSomething())
                {
                    model.MobileNo = model.MobileNo.Contains("+") ? model.MobileNo.Replace("+", "") : model.MobileNo;
                    model.MobileNo = model.MobileNo.Trim();
                }

                model.PANo = Helpers.CompletePANo(model.PANo);

                ExistingCustomerViewModel pmsCustomer = await APIHandler.GetPMSItem<ExistingCustomerViewModel>(String.Format("api/Reference/GetProspectByName?email={0}&paNo={1}&projectCode={2}&firstName={3}&lastName={4}&birthdate={5}&mobileNo={6}", String.Empty, model.PANo, model.Project, model.FirstName, model.LastName, model.Birthdate, model.MobileNo));

                result.IsSuccessful = pmsCustomer.IsSomething();

                if (!result.IsSuccessful)
                {
                    result.Messages.Add("No user was found.");
                }
                else
                {
                    result.Messages.Add("User was found.");
                }
            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                result.Messages.Add("Something went wrong. Please refresh the page and try again.");
            }

            return result;
        }

        public async Task<List<PMSProspectModel>> FindPMSProspect([FromBody]CheckPSCloudUserViewModel model)
        {
            List<PMSProspectModel> result = new List<PMSProspectModel>();

            String url = String.Format("api/Reference/GetProspectByName?projectCode={0}&firstName={1}&lastName={2}", model.Project, model.FirstName, model.LastName);
            var prospects = await APIHandler.GetPMSList<PMSProspectModel>(url);

            if (prospects.IsSomething() && prospects.Any())
            {
                result = prospects;
            }


            return result;
        }

        [HttpPost]
        public async Task<PMSMessageResponse> UpdateProspect(PMSProspectModel prospect)
        {
            PMSMessageResponse result = new PMSMessageResponse();

            //ExistingCustomerViewModel pmsCustomer = await APIHandler.GetPMSItem<ExistingCustomerViewModel>(String.Format("api/Reference/GetProspectByName?email={0}&paNo={1}&projectCode={2}&firstName={3}&lastName={4}&birthdate={5}&mobileNo={6}", String.Empty, String.Empty, prospect.ProjectCode, prospect.FirstName, prospect.Surname, prospect.DateOfBirth, prospect.MobileNumber));

            List<ExistingCustomerViewModel> pmsCustomer = await APIHandler.GetPMSList<ExistingCustomerViewModel>(String.Format("api/Reference/GetProspectByIdSite?ProspectId={0}&Site={1}", prospect.ProspectId, prospect.ProjectCode));            

            if (pmsCustomer.IsSomething())
            {
                PMSProspectModel pMSProspect = new PMSProspectModel()
                {
                    Id = pmsCustomer[0].Id,
                    FirstName = prospect.FirstName,
                    Surname = prospect.Surname,
                    DateOfBirth = prospect.DateOfBirth,
                    CompositeKey = pmsCustomer[0].Key,
                    EmailAddress = prospect.EmailAddress,
                    MobileNumber = prospect.MobileNumber,
                    LastModifiedBy = AdminWebAuthObject.AdministrationAuthenticatedUser.UN,
                    ProjectCode = prospect.ProjectCode
                };

                result = await PSC_UpdateCustomerInfo(pMSProspect);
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

        #endregion

        #region Check Dragonpay Expired Transactions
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

        [HttpGet]
        public async Task<MessageResponse> CheckExpiredDragonpayTransaction()
        {
            MessageResponse result = new MessageResponse();
            try
            {
                List<PaymentTransaction> listPendingTransaction = _paymentTransactionRepository.GetDragonpayPendingTransactionStatuses().ToList();

                foreach (var item in listPendingTransaction)
                {
                    string dragonPayStatus = await APIHandler.GetDragonPayStatus("FORESTLAKE", "t4u2ifVLSjvqp16", item.OrderRef);
                    //var dragonPayStatus = await GetDragonpayTransactionStatusAsync(item.OrderRef);

                    if (dragonPayStatus != "S")
                    {
                        PaymentTransaction trans = _paymentTransactionRepository.GetByRefCode(item.OrderRef);
                        trans.Status = "C";
                        trans.LastModifiedBy = "Dragonpay_Checker";
                        result = _paymentTransactionRepository.Update(trans);

                        if (result.IsSuccessful)
                        {
                            String updateLotStatusURL = "api/Reference/UpdateLotStatusOnline";
                            UpdateLotStatusModel updateLot = new UpdateLotStatusModel()
                            {
                                Id = item.TempLotBooking.LotId,
                                Key = item.TempLotBooking.LotKey,
                                StatusCode = "LOT_STATUS_A",
                                ProjectCode = item.TempLotBooking.ProjectCode
                            };
                            await APIHandler.PostToPMS<UpdateLotStatusModel>(updateLotStatusURL, updateLot);
                        }
                    }
                }
                result.Count = listPendingTransaction.Count;
                result.IsSuccessful = true;
            }
            catch(Exception ex)
            {
                result.IsSuccessful = false;
                LogUtility.WriteLog(LogUtility.Types.Exception, "Check Expired Dragonpay Transaction", ex.Message);
            }

            return result;
        }

        [HttpGet]
        public async Task<MessageResponse> CheckDragonpayLotBookingTransaction()
        {
            MessageResponse result = new MessageResponse();
            try
            {
                List<PaymentTransaction> GetDragonpayNullLotBookings = _paymentTransactionRepository.GetDragonpayNullLotBookings().ToList();
                var count = 0;
                BookingMessageViewModel model = new BookingMessageViewModel();

                foreach (var item in GetDragonpayNullLotBookings)
                {
                    string dragonPayStatus = await APIHandler.GetDragonPayStatus("FORESTLAKE", "t4u2ifVLSjvqp16", item.OrderRef);
                    //var dragonPayStatus = await GetDragonpayTransactionStatusAsync(item.OrderRef);

                    String ContractIdKey = item.TempLotBooking.ContractId + "_" + item.TempLotBooking.ContractKey;
                    String getContractURL = String.Format("api/Reference/GetContractByIdKeyProj?ProjectCode={0}&ContractIdKey={1}", item.ProjectCode, ContractIdKey.ToUpper());
                    PMSContractModel selectedContract = await APIHandler.GetPMSItem<PMSContractModel>(getContractURL);

                    PaymentTransaction trans = _paymentTransactionRepository.GetByRefCode(item.OrderRef);
                    trans.PurchaseAgreementNumber = selectedContract.PurchaseAgreementNumber;
                    result = _paymentTransactionRepository.Update(trans);

                    if (selectedContract.IsSomething())
                    {
                        var reissuePABAF = new Areas.HeadOffice.Controllers.AdministrationController().AdminReIssuePABAF(item.OrderRef);
                        await reissuePABAF;
                        bool reissuePABAFStatus = reissuePABAF.Result.IsSuccessful;
                    }

                    if (dragonPayStatus == "S" && selectedContract.IsNothing())
                    {
                        model.IsPaidOnline = true;
                        PaymentController paymentController = new PaymentController();
                        result = await paymentController.CreatePMSContract(item.OrderRef);

                        if (result.IsSuccessful)
                        {
                            //Update lot status to booked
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


                            //Send email to client and supervisor
                            PaymentTransaction transaction = _paymentTransactionRepository.GetByRefCode(item.OrderRef);
                            if (transaction.IsSomething())
                            {
                                BookingSuccessViewModel ListPaReference = new BookingSuccessViewModel();
                                ListPaReference.PANo = transaction.PurchaseAgreementNumber;
                                ListPaReference.RefNo = transaction.OrderRef;
                                model.BookingList.Add(ListPaReference);

                                //send email to supervisors
                                String supervisorProjectCode = "SALES_ADMIN_" + transaction.ProjectCode;
                                Reference supervisorEmail = _referenceRepository.GetByReferenceCode(supervisorProjectCode);

                                String Message = String.Format("<html><label>Good Day, Sales Admin Supervisor!</label> <br/><br/> <label>This is to notify you that a customer has paid a successful online transaction on <b>{1}</b> with Reference No: <b>{0}</b>. Please be informed that this transaction must issue an official receipt as soon as possible.</label> <br/><br/> <label>Thank you and God bless,</label> <br/> <label>MyForestLake Customer Portal</label></html>", transaction.OrderRef, transaction.CreatedDate.ToString("dddd, dd MMMM yyyy"));
                                String EmailSubject = "MyForestLake Customer Portal Notification";
                                String EmailTo = supervisorEmail.Name;
                                await EmailSender.SendMailAsync(Message, EmailSubject, EmailTo, null);

                                Customer customer = _customerRepository.GetByUsername(transaction.CreatedBy);
                                if (customer.IsSomething())
                                {
                                    String paymentPlanURL = String.Format("api/Reference/GetProjectPaymentPlansForOnline?projectCode={0}", transaction.TempLotBooking.ProjectCode);

                                    List<PMSPaymentPlanModel> paymentPlans = await APIHandler.GetPMSList<PMSPaymentPlanModel>(paymentPlanURL);

                                    PMSPaymentPlanModel paymentPlan = new PMSPaymentPlanModel();

                                    if (paymentPlans.IsSomething() && paymentPlans.Any())
                                    {
                                        paymentPlan = paymentPlans.Find(x => x.PaymentPlan.Id == transaction.TempLotBooking.PaymentPlanId);
                                    }

                                    String emailTo = customer.EmailAddress;
                                    if (emailTo.IsSomething())
                                    {
                                        String emailSubject = "MyForestLake Customer Portal Notification";
                                        string Htmlbody = EmailSender.LotPurchaseEmailBody(customer.FullName, transaction.LastModifiedDate, transaction.PurchaseAgreementNumber,
                                        transaction.OrderRef, "PHP " + transaction.Amount.ToString("#,##.00"),
                                        paymentPlan.Description);

                                        List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                                        await EmailSender.SendMailAsync(Htmlbody, emailSubject, emailTo, attachments);
                                    }
                                }
                            }
                        }
                    }
                    count++;
                }

                result.Count = count;
                result.IsSuccessful = true;
            }
            catch(Exception ex)
            {
                result.IsSuccessful = false;
                LogUtility.WriteLog(LogUtility.Types.Exception, "Check Expired Dragonpay Transaction", ex.Message);
            }

            return result;
        }

        [HttpGet]
        public async Task<MessageResponse> CheckSuccessDragonpayTransaction(DateTime dateFrom, DateTime dateTo)
        {
            MessageResponse result = new MessageResponse();
            try
            {
                List<PaymentTransaction> paymentTransactions = _paymentTransactionRepository.GetAllByDate(dateFrom, dateTo.AddDays(1)).ToList();
                var count = 0;
                foreach (var item in paymentTransactions)
                {
                    string dragonPayStatus = await APIHandler.GetDragonPayStatus("FORESTLAKE", "t4u2ifVLSjvqp16", item.OrderRef);
                    //var dragonPayStatus = await GetDragonpayTransactionStatusAsync(item.OrderRef);

                    if (dragonPayStatus == "S")
                    {
                        PaymentTransaction trans = _paymentTransactionRepository.GetByRefCode(item.OrderRef);
                        if (trans.PaymentFromId == 56 || trans.PaymentFromId == 7)
                        {
                            //send email to supervisors
                            String supervisorProjectCode = "SALES_ADMIN_" + item.ProjectCode;
                            Reference supervisorEmail = _referenceRepository.GetByReferenceCode(supervisorProjectCode);

                            String Message = String.Format("<html><label>Good Day, Sales Admin Supervisor!</label> <br/><br/> <label>This is to notify you that a customer has paid a successful online transaction with Reference No: <b>{0}</b>. Please be informed that this transaction must issue an official receipt as soon as possible.</label> <br/><br/> <label>Thank you and God bless,</label> <br/> <label>MyForestLake Customer Portal</label></html>", String.Format("{0}", trans.OrderRef));
                            String EmailSubject = "MyForestLake Customer Portal Notification";
                            String EmailTo = supervisorEmail.Name;
                            await EmailSender.SendMailAsync(Message, EmailSubject, EmailTo, null);

                            trans.Status = "0";
                        }
                        else
                        {
                            trans.Status = "S";
                        }

                        trans.LastModifiedBy = "Dragonpay_Checker";
                        result = _paymentTransactionRepository.Update(trans);

                        //if (result.IsSuccessful)
                        //{
                        //    String updateLotStatusURL = "api/Reference/UpdateLotStatusOnline";
                        //    UpdateLotStatusModel updateLot = new UpdateLotStatusModel()
                        //    {
                        //        Id = item.TempLotBooking.LotId,
                        //        Key = item.TempLotBooking.LotKey,
                        //        StatusCode = "LOT_STATUS_A",
                        //        ProjectCode = item.TempLotBooking.ProjectCode
                        //    };
                        //    await APIHandler.PostToPMS<UpdateLotStatusModel>(updateLotStatusURL, updateLot);
                        //}
                        count++;
                    }
                }
                result.Count = count;
                result.IsSuccessful = true;
            }
            catch(Exception ex)
            {
                result.IsSuccessful = false;
                LogUtility.WriteLog(LogUtility.Types.Exception, "Check Expired Dragonpay Transaction", ex.Message);
            }

            return result;
        }
        #endregion


        #region Customer Location

        [HttpGet]
        public List<Customer> GetByFirstNameLastName(String firstname, String lastname)
        {
            return _customerRepository.GetByFirstNameLastName(firstname, lastname).ToList();
        }
        public async Task<CustomerLocationViewModel> GetCustomerByUsername(String username)
        {
            CustomerLocationViewModel result = null;

            try
            {
                Customer customer = _customerRepository.GetByUsername(username);

                if (customer.IsSomething())
                {
                    result = new CustomerLocationViewModel();

                    var projects = await GetPMSProjects();

                    if (projects.Any())
                    {
                        var customerProjects = customer.User.ProjectCodes.Split(',');

                        foreach (var item in projects.Where(t => t.Code.Length > 2))
                        {
                            result.PMSProjects.Add(new PMSProjectSelection()
                            {
                                Code = item.Code,
                                IsChecked = customerProjects.Contains(item.Code)
                            });
                        }

                        result.Customer = customer;

                    }
                }
            }
            catch (Exception ex)
            {

            }

            return result;
        }

        [HttpPost]
        public MessageResponse SaveCustomerLocation([FromBody] User user)
        {
            MessageResponse result = new MessageResponse();

            try
            {
                User model = _userRepository.GetByUsername(user.Username);
                if (model.IsSomething())
                {
                    model.ProjectCodes = user.ProjectCodes;
                    model.LastModifiedBy = AdminWebAuthObject.AdministrationAuthenticatedUser.UN;
                    result = _userRepository.Update(model);
                    if (result.IsSuccessful)
                    {
                        result.Id = model.Id;
                        //result.Messages = new List<string>();
                        //result.Messages.Add("Location was successfuly added to the customer");
                    }
                }
            }
            catch (Exception ex)
            {


            }

            return result;
        }

        [HttpPost]
        public MessageResponse SaveCustomerInformation([FromBody] Customer customer)
        {
            MessageResponse result = new MessageResponse();

            try
            {
                Customer model = _customerRepository.GetById(customer.Id);
                result.IsSuccessful = true;

                if (_customerRepository.CheckIfMobileNoExists(customer.MobileNumber, customer.Id))
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("The inputted mobile number is already in used by other customer. Please try another mobile number.");
                }

                if (customer.MobileNumber.Substring(0, 2) != "63")
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("The inputted mobile number is in wrong format. Please start with 63 as 0 on mobile number");
                }
                if (customer.MobileNumber.Length != 12)
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("The inputted mobile number is in wrong format. Please enter the complete mobile number");
                }

                if (_customerRepository.CheckIfEmailExists(customer.EmailAddress, customer.Id))
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("The inputted email address is already in used by other customer. Please try another email address.");
                }

                if (model.IsSomething() && result.IsSuccessful)
                {
                    model.FirstName = customer.FirstName;
                    model.MiddleName = customer.MiddleName;
                    model.LastName = customer.LastName;
                    model.MobileNumber = customer.MobileNumber;
                    model.EmailAddress = customer.EmailAddress;
                    model.Birthdate = customer.Birthdate;
                    model.LastModifiedBy = AdminWebAuthObject.AdministrationAuthenticatedUser.UN;

                    result = _customerRepository.Update(model);
                    if (result.IsSuccessful)
                    {
                        result.Messages = new List<string>();
                        result.Messages.Add("Customer's information and location was successfully updated.");
                    }
                }
                else
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Customer's information and location was unsuccessfully updated.");
                }
            }
            catch (Exception ex)
            {


            }

            return result;
        }
        [HttpGet]
        public async Task<MessageResponse> ResetPassword(int id, string email)
        {
            MessageResponse result = new MessageResponse();

            try
            {
                Customer customer = _customerRepository.GetByUserId(id);
                if (customer.IsSomething())
                {
                    User user = customer.User;
                    String password = "Myforestlake2023";

                    user.LastModifiedBy = customer.User.Username;
                    user.PasswordHash = Cryptography.GetMd5Hash(String.Concat(Cryptography.Encrypt(customer.User.Username, true), Cryptography.Encrypt(password, true)));

                    MessageResponse response = _userRepository.Update(user);
                    result.IsSuccessful = response.IsSuccessful;

                    if (response.IsSuccessful)
                    {
                        result.Messages.Add("You have succesfully reset your password. Your new password was sent to your email address.");

                        #region SEND EMAIL

                        String message;
                        String emailTo;
                        String emailSubject;
                        List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();

                        // Send email to client
                        message = String.Format("<html><b>Hi {0},</b> <br/><br/> Your password has been reset successfully, below is your new credentials. <br/> <br/> <b>Username:</b> {1} <br/> <b>New Password:</b> {2} <br/></html>", String.Format("{0} {1} {2}", customer.FirstName, customer.MiddleName, customer.LastName), user.Username, password);
                        emailTo = customer.EmailAddress != null ? customer.EmailAddress : "customerportal@forestlakeparks.com";
                        emailSubject = "MyForestLake Password Reset";
                        attachments = new List<EmailAttachmentViewModel>();

                        EmailSender.SendMail(message, emailSubject, emailTo, attachments);

                        if (customer.MobileNumber.IsSomething())
                        {
                            await SMSUtility.Send(new SMSParam()
                            {
                                TemplateCode = "SMS_TEMPLATE_RESET_PASSWORD",
                                CustomerName = customer.FirstName,
                                Username = user.Username,
                                Password = password,
                                MobileNumber = customer.MobileNumber,
                            });
                        }


                        //Send Email to email address of sales admin supervisor
                        message = String.Format("<html><b>Hi {0},</b> <br/><br/> Password of client {3} has been reset successfully, below are his/her new credentials. <br/> <br/> <b>Username:</b> {1} <br/> <br/> <b>New Password:</b> {2} </html>", AdminWebAuthObject.AdministrationAuthenticatedUser.FN, user.Username, password, String.Format("{0} {1} {2}", customer.FirstName, customer.MiddleName, customer.LastName));
                        emailTo = AdminWebAuthObject.AdministrationAuthenticatedUser.EA;
                        emailSubject = "MyForestLake Customer Password Reset";
                        attachments = new List<EmailAttachmentViewModel>();

                        EmailSender.SendMail(message, emailSubject, emailTo, attachments);
                        #endregion
                    }
                    else
                    {
                        result.IsSuccessful = false;
                        result.Messages.Add("Password reset failed. Kindly contact our support or try again.");
                        LogUtility.WriteLog(LogUtility.Types.Exception, "Reset Password", response.Messages.FirstOrDefault());
                    }
                }
                else
                {
                    result.IsSuccessful = false;
                    result.Messages.Add("Account was not found in our records.");
                }
            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                result.Messages.Add("Password reset failed. Kindly contact our support or try again.");
                LogUtility.WriteLog(LogUtility.Types.Exception, "Reset Password", ex.Message);
            }

            return result;
        }

        #endregion

        #region Public Methods

        public List<CountryList> GetCountryList()
        {
            var result = new List<CountryList>();
            var country = new CountryList();
            foreach (var item in country.CountryLists)
            {
                result.Add(new CountryList()
                {
                    Text = item.Key,
                    Value = item.Value
                });
            };
            return result.OrderBy(t => t.Text).ToList();
        }

        [HttpPost]
        [AllowAnonymous]
        public MessageResponse LogInUsingSocialMedia([System.Web.Http.FromBody]SocialMediaLogInViewModel model)
        {
            MessageResponse response = new MessageResponse();

            try
            {

                Reference socialMediaType = _referenceRepository.GetByReferenceCode(model.Type);
                SocialMediaAccount socialMediaAccount = _socialMediaAccountRepository.GetByAccountType(model.UserId, socialMediaType.Id);

                if (socialMediaAccount.IsNothing())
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

                    if (response.IsSuccessful)
                    {
                        UserAuthenticationViewModel signInModel = new UserAuthenticationViewModel()
                        {
                            Id = user.Id,
                            Username = user.Username,
                            ProjectCodes = user.ProjectCodes,
                            FullName = user.CustomerName,
                            IsRegistrationCompleted = false,
                        };

                        PublicController controller = new PublicController();
                        controller.SignIn(signInModel, false);

                        response.Messages.Add("NEW_REGISTRATION");
                    }
                    else
                    {
                        foreach (var item in response.Messages)
                        {
                            LogUtility.WriteLog(LogUtility.Types.Exception, "Log in Social Media", item);
                        }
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

                    PublicController controller = new PublicController();
                    controller.SignIn(signInModel, false);
                    response.IsSuccessful = true;
                    response.Messages.Add(signInModel.IsRegistrationCompleted ? "COMPLETED_REGISTRATION" : "NEW_REGISTRATION");
                }

            }
            catch (Exception ex)
            {
                LogUtility.WriteLog(LogUtility.Types.Exception, "Log in Social Media", ex.Message);
            }

            return response;
        }



        public async System.Threading.Tasks.Task<BookingPaymentPlanModel> GetPaymentPlansForOnline(String pc)
        {
            BookingPaymentPlanModel result = new BookingPaymentPlanModel();
            result.PaymentPlans = new List<DropDownViewModel>();

            result.PaymentPlans.Add(new PaymentTermDropDownViewModel()
            {
                Text = "Choose your payment plan",
                Code = "",
                Value = String.Empty
            });

            String paymentPlanURL = String.Format("api/Reference/GetProjectPaymentPlansForOnline?projectCode={0}", pc);

            List<PMSPaymentPlanModel> paymentPlans = await APIHandler.GetPMSList<PMSPaymentPlanModel>(paymentPlanURL);

            if (paymentPlans.IsSomething() && paymentPlans.Any())
            {
                AppConfig configPaymentTerms = _appConfigRepository.GetCode("FILTERED_CUSTOMER_PAYMENT_TERM");

                List<String> filteredPaymentPlanList = configPaymentTerms.Value.Split(',').ToList();

                foreach (var item in paymentPlans)
                {
                    result.PaymentPlans.Add(new PaymentTermDropDownViewModel()
                    {
                        Text = item.Description,
                        Code = item.Code,
                        Value = item.PaymentPlan.ComposedId,
                        IsNoAgent = filteredPaymentPlanList.Contains(item.Code)
                    });
                }



                if (configPaymentTerms.IsSomething())
                {
                    List<String> filteredPaymentPlans = new List<string>();
                    filteredPaymentPlans = configPaymentTerms.Value.Split(',').ToList();
                    result.FilteredPaymentPlans = filteredPaymentPlans;
                }
            }

            return result;
        }

        public async Task<List<PMSProject>> GetPMSProjects()
        {
            List<PMSProject> result = new List<PMSProject>();
            try
            {
                String projectURL = "api/Reference/GetProjectsForMasterFile";
                List<PMSProject> pMSProjects = await APIHandler.GetPMSList<PMSProject>(projectURL);
                if (pMSProjects.Any())
                {
                    result = pMSProjects.OrderBy(t => t.Code).ToList();
                }
            }
            catch (Exception)
            {

            }

            return result;

        }
        #endregion

        #region Global Agent


        //public async Task<PMSMessageResponse> PSC_UpdateCustomerInfo(PMSProspectModel model)
        //{
        //    PMSMessageResponse response = new PMSMessageResponse();

        //    try
        //    {
        //        String updateProspectURL = "api/Reference/UpdateProspect_Portal";

        //        response = await APIHandler.PostToPMS<PMSMessageResponse>(updateProspectURL, model);
        //    }
        //    catch (Exception ex)
        //    {
        //        response.IsSuccess = false;
        //        LogUtility.WriteLog(LogUtility.Types.Exception, "PSC_UpdateCustomerInfo", ex.Message);
        //    }

        //    return response;
        //}

        //public async Task<MessageResponse> CreateGlobalAgent(GlobalAgentViewModel model)
        //{
        //    MessageResponse result = new MessageResponse();

        //    try
        //    {
        //        String globalAgentUrl = String.Format("api/Reference/CreateAgent2");
        //        PMSMessageResponse pmsResponse = await APIHandler.PostToPMS<PMSMessageResponse>(globalAgentUrl, model);
        //        result.IsSuccessful = pmsResponse.IsSuccess;
        //    }
        //    catch (Exception ex)
        //    {
        //        result.IsSuccessful = false;
        //        LogUtility.WriteLog(LogUtility.Types.Exception, "Global Agent Exception", ex.Message);
        //    }

        //    return result;

        //}

        public async Task<MessageResponse> CreateGlobalAgent([FromBody]GlobalAgentViewModel param)
        {
            MessageResponse response = new MessageResponse();

            //param.AgentId = "";
            //param.AgentLevel = "A1AABF91-188C-4754-9FCD-78EEF275512B";
            //param.DateRecruited = DateTime.Now;
            //param.District = "C4FFC032-BCD7-4648-95E4-6D6A9DD13B68";
            //param.Key = "";
            //param.Project = "";
            //param.Prospect = "";
            //param.DateOfBirth = DateTime.Now.AddYears(-20);

            try
            {
                String globalAgentUrl = String.Format("api/Reference/CreateAgent2");
                PMSMessageResponse pmsResponse = await APIHandler.PostToPMS<PMSMessageResponse>(globalAgentUrl, param);
                response.IsSuccessful = pmsResponse.IsSuccess;
                response.AgentId = pmsResponse.AgentId;
                response.AgentKey = pmsResponse.AgentKey;
            }
            catch (Exception ex)
            {
                LogUtility.WriteLog(LogUtility.Types.Exception, "Create Global Agent V2", ex.ToString());
            }

            return response;

        }

        public async Task<MessageResponse> ApproveGlobalAgent([FromBody]GlobalAgentViewModel param)
        {
            MessageResponse response = new MessageResponse();

            try
            {
                String globalAgentUrl = String.Format("api/Reference/CreateAgent2");
                PMSMessageResponse pmsResponse = await APIHandler.PostToPMS<PMSMessageResponse>(globalAgentUrl, param);
                response.IsSuccessful = pmsResponse.IsSuccess;
                response.AgentId = pmsResponse.AgentId;
                response.AgentKey = pmsResponse.AgentKey;
            }
            catch (Exception ex)
            {
                LogUtility.WriteLog(LogUtility.Types.Exception, "Create Global Agent V2", ex.ToString());
            }

            return response;

        }

        public async Task<MessageResponse> UpdateGlobalAgent([FromBody]GlobalAgentViewModel param)
        {
            MessageResponse response = new MessageResponse();

            //param.AgentId = "";
            //param.AgentLevel = "A1AABF91-188C-4754-9FCD-78EEF275512B";
            //param.DateRecruited = DateTime.Now;
            //param.District = "C4FFC032-BCD7-4648-95E4-6D6A9DD13B68";
            //param.Key = "";
            //param.Project = "";
            //param.Prospect = "";
            //param.DateOfBirth = DateTime.Now.AddYears(-20);

            try
            {
                String globalAgentUrl = String.Format("api/Reference/UpdateGlobalAgent");
                PMSMessageResponse pmsResponse = await APIHandler.PostToPMS<PMSMessageResponse>(globalAgentUrl, param);
                response.IsSuccessful = pmsResponse.IsSuccess;
                response.AgentId = pmsResponse.AgentId;
                response.AgentKey = pmsResponse.AgentKey;
            }
            catch (Exception ex)
            {
                LogUtility.WriteLog(LogUtility.Types.Exception, "Update Global Agent", ex.ToString());
            }

            return response;

        }

        public MessageResponse CreatePortalGlobalAgent([FromBody] GlobalAgent model)
        {
            MessageResponse result = new MessageResponse();

            GlobalAgent reference = _globalAgentRepository.GetByAgentId(model.AgentId);

            if (reference.IsSomething())
            {
                result.IsSuccessful = false;
                result.Messages.Add("Record already exists.");
                return result;
            }
            model.IsApproved = true;
            result = _globalAgentRepository.Create(model);

            return result;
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
        public async Task<MessageResponse> RegisterTemporaryGlobalAgent()
        {
            MessageResponse result = new MessageResponse();

            var request = HttpContext.Current.Request;
            String imageFileName = String.Empty;

            String test = request.Form["agentParamHeader"];
            result.AgentId = test;
            AgentParamHeader paramHeader = JsonConvert.DeserializeObject<AgentParamHeader>(request.Form["agentParamHeader"]);
            List<GlobalAgent> globalAgentForm = paramHeader.param;

            foreach (var model in globalAgentForm)
            {
                result = _globalAgentRepository.Create(model);
                if (result.IsSuccessful)
                {
                    if (request.Files.Count > 0 && result.IsSuccessful)
                    {
                        HttpPostedFile file = request.Files[0];
                        String message = String.Empty;
                        imageFileName = String.Concat("AGENT-", result.Id);
                        String customerIdpath = System.Web.Hosting.HostingEnvironment.MapPath("~/FileStash/AgentID/");

                        result.IsSuccessful = SaveImageToPath(file, imageFileName, customerIdpath, out message);

                        GlobalAgent currentUser = _globalAgentRepository.GetById(result.Id);
                        if (currentUser.IdPath.IsNothing())
                        {
                            currentUser.IdPath = imageFileName;
                            _globalAgentRepository.Update(currentUser);
                        }

                        if (!result.IsSuccessful)
                        {
                            result.Messages.Add(message);
                            return result;
                        }
                    }
                }
            }

            return result;
        }
        [HttpGet]
        public List<GlobalAgent> GetAllGlobalAgent()
        {
            return _globalAgentRepository.GetAll().OrderBy(t => t.FirstName).ToList();
        }

        [HttpGet]
        public List<GlobalAgent> GetGlobalAgentsBy(string searchTerm)
        {
            List<GlobalAgent> result = new List<GlobalAgent>();

            if (searchTerm.IsSomething())
            {
                searchTerm = searchTerm.ToLower();

                List<GlobalAgent> model = _globalAgentRepository.GetAll().ToList();

                result = model.Where(t => t.FirstName.ToLower().Contains(searchTerm)
                || t.MiddleName.ToLower().Contains(searchTerm)
                || t.Surname.ToLower().Contains(searchTerm)).ToList();
            }

            return result;
        }

        [HttpPost]
        public GlobalAgentTableSearchModel GetListGlobalAgent([FromBody] DataFilterModel filter)
        {
            GlobalAgentTableSearchModel result = new GlobalAgentTableSearchModel();

            List<GlobalAgent> model = _globalAgentRepository.GetAll().ToList();

            if (model.Any() && filter.SearchTerm.IsSomething())
            {
                filter.SearchTerm = filter.SearchTerm.ToLower();

                model = model.Where(t => t.AgentCode.ToLower().Contains(filter.SearchTerm)
                || t.FirstName.ToLower().Contains(filter.SearchTerm) 
                || t.MiddleName.ToLower().Contains(filter.SearchTerm) 
                || t.Surname.ToLower().Contains(filter.SearchTerm)
                || t.AgentLevel.ToLower().Contains(filter.SearchTerm)).ToList();
            }

            result.TotalRows = model.Count();
            result.PageIndex = filter.PageIndex;

            result.Data = model.Skip(filter.PageIndex * filter.NumberOfRows).Take(filter.NumberOfRows).Select(t => new TableRetrievalGlobalAgentTableViewModel(t)).ToList();

            return result;
        }

        [HttpPost]
        public GlobalAgentTableSearchModel GetListTemporaryGlobalAgent([FromBody] DataFilterModel filter)
        {
            GlobalAgentTableSearchModel result = new GlobalAgentTableSearchModel();

            List<GlobalAgent> model = _globalAgentRepository.GetAllTemporary().ToList();

            if (model.Any() && filter.SearchTerm.IsSomething())
            {
                filter.SearchTerm = filter.SearchTerm.ToLower();

                model = model.Where(t => t.AgentCode.ToLower().Contains(filter.SearchTerm)
                || t.FirstName.ToLower().Contains(filter.SearchTerm) 
                || t.MiddleName.ToLower().Contains(filter.SearchTerm) 
                || t.Surname.ToLower().Contains(filter.SearchTerm)
                || t.AgentLevel.ToLower().Contains(filter.SearchTerm)).ToList();
            }

            result.TotalRows = model.Count();
            result.PageIndex = filter.PageIndex;

            result.Data = model.Skip(filter.PageIndex * filter.NumberOfRows).Take(filter.NumberOfRows).Select(t => new TableRetrievalGlobalAgentTableViewModel(t)).ToList();

            return result;
        }

        [HttpGet]
        public GlobalAgent GetTemporaryAgentById(String id)
        {
            GlobalAgent reference = _globalAgentRepository.GetTemporaryAgentById(id);
            return reference;
        }

        [HttpGet]
        public GlobalAgent GetListGlobalAgentById(String id)
        {
            GlobalAgent reference = _globalAgentRepository.GetByAgentId(id);
            return reference;
        }
        public MessageResponse UpdatePortalGlobalAgent([FromBody] GlobalAgentViewModel model)
        {
            MessageResponse result = new MessageResponse();

            GlobalAgent globalAgent = _globalAgentRepository.GetByAgentId(model.AgentId);

            if (globalAgent.IsSomething())
            {
                globalAgent.FirstName = model.FirstName;
                globalAgent.MiddleName = model.MiddleName;
                globalAgent.Surname = model.Surname;
                globalAgent.SuperiorFirstName = model.SuperiorFirstName;
                globalAgent.SuperiorMiddleName = model.SuperiorMiddleName;
                globalAgent.SuperiorSurname = model.SuperiorSurname;
                globalAgent.SuperiorName = model.SuperiorName;
                globalAgent.TinNumber = model.TinNumber;
                globalAgent.TelephoneNumber = model.TelephoneNumber;
                globalAgent.MobileNumber = model.MobileNumber;
                globalAgent.EmailAddress = model.EmailAddress;
                globalAgent.DateRecruited = model.DateRecruited;
                globalAgent.DateOfBirth = model.DateOfBirth;
                globalAgent.PlaceOfBirth = model.PlaceOfBirth;
                globalAgent.AgentLevel = model.AgentLevel;
                globalAgent.CivilStatus = model.CivilStatus;
                globalAgent.Nationality = model.Nationality;
                globalAgent.Gender = model.Gender;
                globalAgent.PRCLicenseNumber = model.PRCLicenseNumber;
                globalAgent.PostalAddressType = model.PostalAddressType;
                globalAgent.Street = model.Street;
                globalAgent.Barangay = model.Barangay;
                globalAgent.District = model.District;
                globalAgent.TownOrCity = model.TownOrCity;
                globalAgent.Province = model.Province;
                globalAgent.Project = model.Project;
                globalAgent.Prospect = model.Prospect;
                globalAgent.Superior = model.Superior;
                globalAgent.ReceiveSmsUpdate = model.ReceiveSmsUpdate;
                globalAgent.IsApproved = true;

                result = _globalAgentRepository.Update(globalAgent);

                if (result.IsSuccessful)
                {
                    result.Messages = new List<string>();
                    result.Messages.Add(String.Format("Global Agent Updated successfully"));
                }
            }

            return result;
        }
        public MessageResponse UpdateTemporaryGlobalAgent([FromBody] GlobalAgentViewModel model)
        {
            MessageResponse result = new MessageResponse();

            GlobalAgent globalAgent = _globalAgentRepository.GetTemporaryAgentById(model.SelectedId);

            if (globalAgent.IsSomething())
            {
                //Update Agent Status as approved
                globalAgent.AgentId = model.AgentId;
                globalAgent.AgentKey = model.AgentKey;
                globalAgent.AgentCode = model.AgentCode.Substring(model.AgentCode.Length - 7);
                globalAgent.IsApproved = model.IsApproved;
                globalAgent.IsPending = model.IsPending;

                result = _globalAgentRepository.Update(globalAgent);

                if (result.IsSuccessful)
                {
                    String AgentTemplateURL = "";
                    String SD = "4165E019-B73C-4D48-9C71-88BADC8C369C_20150724";
                    String AM = "DBE6272D-447D-4A9A-8EBC-ECE588AE5D74_20150724";
                    String UM = "A1AABF91-188C-4754-9FCD-78EEF275512B_20150724";
                    String SC = "7EC5A50E-2634-4689-84AB-4CB596FED68D_20150724";
                    bool IsSuperior = false;

                    if (WebAuthObject.IsProductionStage)
                    {
                        if (globalAgent.AgentLevel == SD.ToLower())
                        {
                            AgentTemplateURL = "http://dev.forestlakeparks.com:8085/Public/DigitalAgentRegistration?AgentLevel=" + AM.ToLower() + "&AgentId=" + globalAgent.AgentId;
                            IsSuperior = true;
                        }
                        else if (globalAgent.AgentLevel == AM.ToLower())
                        {
                            AgentTemplateURL = "http://dev.forestlakeparks.com:8085/Public/DigitalAgentRegistration?AgentLevel=" + UM.ToLower() + "&AgentId=" + globalAgent.AgentId;
                            IsSuperior = true;
                        }
                        else if (globalAgent.AgentLevel == UM.ToLower())
                        {
                            AgentTemplateURL = "http://dev.forestlakeparks.com:8085/Public/DigitalAgentRegistration?AgentLevel=" + SC.ToLower() + "&AgentId=" + globalAgent.AgentId;
                            IsSuperior = true;
                        }
                        else if (globalAgent.AgentLevel == SC.ToLower())
                        {
                            AgentTemplateURL = "http://dev.forestlakeparks.com:8085/Public/DigitalAgentRegistration";
                            IsSuperior = false;
                        }
                    }
                    else
                    {
                        if (globalAgent.AgentLevel == SD.ToLower())
                        {
                            AgentTemplateURL = "http://dev.forestlakeparks.com:8085/Public/DigitalAgentRegistration?AgentLevel=" + AM.ToLower() + "&AgentId=" + globalAgent.AgentId;
                            IsSuperior = true;
                        }
                        else if (globalAgent.AgentLevel == AM.ToLower())
                        {
                            AgentTemplateURL = "http://dev.forestlakeparks.com:8085/Public/DigitalAgentRegistration?AgentLevel=" + UM.ToLower() + "&AgentId=" + globalAgent.AgentId;
                            IsSuperior = true;
                        }
                        else if (globalAgent.AgentLevel == UM.ToLower())
                        {
                            AgentTemplateURL = "http://dev.forestlakeparks.com:8085/Public/DigitalAgentRegistration?AgentLevel=" + SC.ToLower() + "&AgentId=" + globalAgent.AgentId;
                            IsSuperior = true;
                        }
                        else if (globalAgent.AgentLevel == SC.ToLower())
                        {
                            AgentTemplateURL = "http://dev.forestlakeparks.com:8085/Public/DigitalAgentRegistration";
                            IsSuperior = false;
                        }
                    }
                    String subject = "MyForestLake Customer Agent Approval";
                    String message = EmailSender.NewAgentEmailTemplate(globalAgent.FirstName + " " + globalAgent.MiddleName + " " + globalAgent.Surname, AgentTemplateURL, globalAgent.AgentLevel, globalAgent.AgentId, globalAgent.AgentCode, IsSuperior);
                    List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                    EmailSender.SendMail(message, subject, globalAgent.EmailAddress, attachments);

                    result.IsSuccessful = true;
                    result.Messages = new List<string>();
                    result.Messages.Add(String.Format("Global Agent has been approved successfully"));
                }
            }

            return result;
        }

        [HttpGet]
        public MessageResponse RejectTemporaryAgent(string SelectedId)
        {
            MessageResponse result = new MessageResponse();

            GlobalAgent globalAgent = _globalAgentRepository.GetTemporaryAgentById(SelectedId);

            globalAgent.IsApproved = false;
            globalAgent.IsPending = false;
            globalAgent.IsDeleted = true;

            result = _globalAgentRepository.Update(globalAgent);

            if (result.IsSuccessful)
            {
                String subject = "MyForestLake Customer Agent Approval";
                String message = EmailSender.RejectAgentEmailTemplate(globalAgent.FirstName + " " + globalAgent.MiddleName + " " + globalAgent.Surname);
                List<EmailAttachmentViewModel> attachments = new List<EmailAttachmentViewModel>();
                EmailSender.SendMail(message, subject, globalAgent.EmailAddress, attachments);

                result.IsSuccessful = true;
                result.Messages = new List<string>();
                result.Messages.Add(String.Format("Global Agent has been rejected successfully"));
            }

            return result;
        }

        #endregion

        [HttpPost]
        public async Task<MessageResponse> ChangeSalesDate([FromBody] ChangeSalesDateViewModel model)
        {
            MessageResponse result = new MessageResponse();
            try
            {
                PaymentTransaction paymentTransaction = _paymentTransactionRepository.GetByPurchaseAgreementNumberLotBooking(model.PurchaseAgreementNumber);
                TempLotBooking tempLotBooking = _tempLotBookingRepository.GetById(Convert.ToInt32(paymentTransaction.TempLotBookingId));

                //Update PSCloud Contract Entry
                String changeSalesDateURL = String.Format("api/Reference/UpdateContractEntry_BPS");
                UpdateChangeSalesDateViewModel pmsResponse = await APIHandler.PostToPMS<UpdateChangeSalesDateViewModel>(changeSalesDateURL, model);

                if(pmsResponse.IsSomething() && pmsResponse.IsSuccess)
                {
                    paymentTransaction.CreatedDate = model.ContractDate;
                    _paymentTransactionRepository.Update(paymentTransaction);
                    tempLotBooking.CreatedDate = model.ContractDate;
                    _tempLotBookingRepository.Update(tempLotBooking);

                    result.IsSuccessful = true;
                    result.Messages.Add("Sales date changed successfully.");
                }
            }
            catch (Exception ex)
            {
                result.IsSuccessful = false;
                result.Messages.Add("Something went wrong. Please refresh the page and try again.");
            }

            return result;
        }
    }
}