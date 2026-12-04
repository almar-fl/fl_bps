using ForestLake.BPS.Repository.Implementation;
using ForestLake.BPS.Repository.Interface;
using ForestLake.CoreLib.Helpers;
using ForestLake.CoreLib.Models;
using ForestLake.CoreLib.ViewModels;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using System.Web.Security;

namespace ForestLake.BPS.Web.Areas.HeadOffice.Controllers
{
    public class LoginController : Controller
    {
        private readonly IHOUserRepository _hOUserRepository;
        private readonly IRoleAccessRepository _roleAccessRepository;


        public LoginController()
        {
            AppDbContext context = new AppDbContext();
            _hOUserRepository = new HOUserRepository(context);
            _roleAccessRepository = new RoleAccessRepository(context);
        }

        //[AllowAnonymous]
        public ActionResult Index()
        {
            SignOut();
            return View();
        }

        [HttpPost]
        [AllowAnonymous]
        [ValidateAntiForgeryToken]
        public ActionResult Index(HeadOfficeLoginViewModel model)
        {
            if (ModelState.IsValid)
            {
                HOUser user = null;
                MessageResponse authenticationResponse = Authenticate(model.Username, model.Password, out user);
                if (authenticationResponse.IsSuccessful && user.IsSomething())
                {
                    AdministrationLoginViewModel userVM = new AdministrationLoginViewModel();
                    String path = String.Empty;

                    userVM.Id = user.Id;
                    userVM.FullName = user.FullName;
                    userVM.Username = user.Username;
                    userVM.IsFirstLogin = user.IsFirstLogin;
                    userVM.EmailAddress = user.EmailAddress;

                    if (user.UserRoles.Any())
                    {
                        List<int> roleIds = user.UserRoles.Select(t => t.RoleId).ToList();
                        List<RoleAccess> roleAccesses = _roleAccessRepository.GetAllByRoleIds(roleIds).Where(t => t.AppModule.Path.IsSomething()).ToList();

                        if (roleAccesses.Any())
                        {
                            userVM.Modules = String.Join(",", roleAccesses.Select(t => t.AppModule.Name).Distinct().ToList());

                            UserRole mainRole = user.UserRoles.FirstOrDefault(t => t.IsMainRole);

                            if (mainRole.IsSomething())
                            {
                                RoleAccess access = roleAccesses.Where(t => t.RoleId == mainRole.RoleId).OrderBy(t => t.AppModule.Name).FirstOrDefault();
                                if (access.IsSomething())
                                {
                                    path = "~/HeadOffice/Administration";
                                }
                            }
                        }
                       
                    }

                    if (path.IsSomething())
                    {
                        SignIn(userVM);

                        return Redirect(path);
                    }

                    return RedirectToAction("Index", "Unauthorized");
                }
                else
                {
                    model.Password = String.Empty;

                    foreach (var item in authenticationResponse.Messages)
                    {
                        ModelState.AddModelError("", item);
                    }
                }
            }


            return View(model);
        }

        public void SignIn(AdministrationLoginViewModel model)
        {
            if (model.IsSomething())
            {

                AdministrationLoginAuthenticationViewModel userVM = new AdministrationLoginAuthenticationViewModel()
                {
                    UI = model.Id,
                    UN = model.Username,
                    FN = model.FullName,
                    FL = model.IsFirstLogin,
                    MD = model.Modules,
                    EA = model.EmailAddress,
                };

                Response.SetAdminAuthCookieValues<AdministrationLoginAuthenticationViewModel>(model.Username, false, String.Empty, true, 60, userVM);
            }
        }


        public MessageResponse Authenticate(String username, String password, out HOUser user)
        {
            MessageResponse result = new MessageResponse();
            user = null;
            result = _hOUserRepository.Authenticate(username, password, out user);
            return result;
        }


        public ActionResult LogOff()
        {
            SignOut();
            return RedirectToAction("Index");
        }

        public void SignOut()
        {
            FormsAuthentication.SignOut();
            AdminWebAuthObject.RemoveAdminAuthenticationCookie();
        }
    }
}