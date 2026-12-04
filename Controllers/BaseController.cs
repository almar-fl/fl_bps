using ForestLake.BPS.Repository.Implementation;
using ForestLake.BPS.Repository.Interface;
using ForestLake.BPS.Web.Attributes;
using ForestLake.CoreLib.Helpers;
using ForestLake.CoreLib.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;

namespace ForestLake.BPS.Web.Controllers
{
    [AuthorizePage]
    public class BaseController : Controller
    {
        private String _controllerName = String.Empty;
        private String _actionName = String.Empty;

        public BaseController()
        {
        }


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
                 WebAuthObject.AuthenticatedUser.IsSomething()
                   && WebAuthObject.AuthenticatedUser.UN.IsSomething();

            if (!(_controllerName.ContainsIgnoreCase("Public")))
            {

                if ((!result))
                {
                    filterContext.Result = RedirectToAction("Login", "Public");
                }
                //else if (result && WebAuthObject.AuthenticatedUser.FL && _actionName != "ChangePassword")
                //{
                //    filterContext.Result = RedirectToAction("ChangePassword", "Home");
                //}
                //else if(result && !WebAuthObject.AuthenticatedUser.RC && _actionName != "CompleteRegistration")
                //{
                //    filterContext.Result = RedirectToAction("CompleteRegistration", "Home");
                //}
            }


            base.OnActionExecuting(filterContext);
        }
    }
}