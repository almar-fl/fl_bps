using ForestLake.BPS.Web.Attributes;
using ForestLake.CoreLib.Helpers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;

namespace ForestLake.BPS.Web.Areas.HeadOffice.Controllers
{
    [HeadOfficeAuthorize]
    public class BaseController : Controller
    {
        private String _controllerName = String.Empty;
        private String _actionName = String.Empty;

        protected override void OnAuthorization(AuthorizationContext filterContext)
        {
            _controllerName = ValueProvider.GetValue("Controller").RawValue.ToString();
            _actionName = ValueProvider.GetValue("Action").RawValue.ToString();

            base.OnAuthorization(filterContext);
        }

        protected override void OnActionExecuting(ActionExecutingContext filterContext)
        {
            _controllerName = ValueProvider.GetValue("Controller").RawValue.ToString();
            _actionName = ValueProvider.GetValue("Action").RawValue.ToString();

            Boolean result =
                HttpContext.Application.IsSomething() &&
                 AdminWebAuthObject.AdministrationAuthenticatedUser.IsSomething()
                   && AdminWebAuthObject.AdministrationAuthenticatedUser.UI.IsSomething();

            if (!(_controllerName.ContainsIgnoreCase("Login")))
            {

                if ((!result))
                {
                    filterContext.Result = RedirectToAction("Index", "Login");
                }
                else if (result && AdminWebAuthObject.AdministrationAuthenticatedUser.FL && _actionName != "ChangePassword")
                {
                    filterContext.Result = RedirectToAction("ChangePassword", "Administration", new { @area = "HeadOffice" });
                }

            }


            base.OnActionExecuting(filterContext);
        }
    }
}