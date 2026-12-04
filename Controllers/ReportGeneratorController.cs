using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;

namespace ForestLake.BPS.Web.Controllers
{
    public class ReportGeneratorController : Controller
    {
        // GET: ReportGenerator
        public ActionResult GenerateOnlinePaymentCollection(string projectCode, DateTime dateFrom, DateTime dateTo, string status, string paymentType, string paymentOption)
        {
            ViewBag.projectCode = projectCode;
            ViewBag.dateFrom = dateFrom;
            ViewBag.dateTo = dateTo;
            ViewBag.status = status;
            ViewBag.paymentType = paymentType;
            ViewBag.paymentOption = paymentOption;
            return PartialView("_OnlinePaymentCollection");
        }
    }
}