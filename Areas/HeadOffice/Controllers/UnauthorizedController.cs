using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;

namespace ForestLake.BPS.Web.Areas.HeadOffice.Controllers
{
    public class UnauthorizedController : Controller
    {
        public ActionResult Index()
        {
            return View();
        }
    }
}