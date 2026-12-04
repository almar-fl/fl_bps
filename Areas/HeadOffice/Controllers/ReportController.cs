using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;

namespace ForestLake.BPS.Web.Areas.HeadOffice.Controllers
{
    public class ReportController : BaseController
    {
        public ActionResult CustomerList()
        {
            return View();
        }

        public ActionResult OnlineSalesReport()
        {
            return View();
        }

        public ActionResult OnlinePaymentCollection()
        {
            return View();
        }

        public ActionResult VoucherableContractsList()
        {
            return View();
        }

     

    }
}