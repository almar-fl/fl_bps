using ForestLake.BPS.Web.Models.Paypal;
using ForestLake.CoreLib.Helpers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Web.Http;

namespace ForestLake.BPS.Web.APIs
{
    [RoutePrefix("PaypalIPN")]
    public class PaypalIPNController : ApiController
    {
        private PayPalValidator _validator;

        public PaypalIPNController()
        {
            this._validator = new PayPalValidator();
        }

        [HttpPost]
        [Route("ipn")]
        public void ReceiveIPN(IPNBindingModel model)
        {
            if (!_validator.ValidateIPN(model.RawRequest)) {

                LogUtility.WriteLog(LogUtility.Types.Exception, "Paypal Logs test", "Error validating payment");
                throw new Exception("Error validating payment");
            }
            switch (model.PaymentStatus)
            {

                case "Completed":
                    LogUtility.WriteLog(LogUtility.Types.Exception, "Paypal Logs test", model.ToString());
                    break;
            }
        }
    }
}
