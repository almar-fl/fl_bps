using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;

namespace ForestLake.BPS.Web.Areas.HeadOffice.Controllers
{
    public class ApprovalController : BaseController
    {
        public ActionResult LotBookingPaymentApproval()
        {
            return View();
        }
        public ActionResult StatementOfAccountPaymentApproval()
        {
            return View();
        }
    }
}