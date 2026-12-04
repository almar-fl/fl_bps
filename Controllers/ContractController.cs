using ForestLake.BPS.Web.Utilities;
using ForestLake.CoreLib.ViewModels;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using System.Web;
using System.Web.Mvc;

namespace ForestLake.BPS.Web.Controllers
{
    public class ContractController : Controller
    {
        // GET: Contract
        //public ActionResult Index()
        //{

        //    return View();
        //}
        public async Task<ActionResult> Index(String PANo)
        {
            ContractQrDetailsViewModel pmsCustomer = await APIHandler.GetPMSItem<ContractQrDetailsViewModel>(String.Format("api/Reference/GetOrByQR?PANo={0}", PANo));
            if (pmsCustomer != null) {
                return View(pmsCustomer);
            }
            else if (pmsCustomer == null) {
                String[] oldSites = { "ILO", "GEN", "BIN" };
                ContractQrDetailsViewModel pmsOldCustomers = new ContractQrDetailsViewModel();
                foreach (var sites in oldSites)
                {
                    ContractQrDetailsViewModel checkPMSCustomer = await APIHandler.GetPMSItem<ContractQrDetailsViewModel>(String.Format("api/Reference/GetOrByQR?PANo={0}&Site={1}", PANo, sites));
                    if (checkPMSCustomer != null)
                    {
                        pmsOldCustomers = checkPMSCustomer;
                    }
                }

                return View(pmsOldCustomers);
            }
            else
            {
                return new HttpNotFoundResult("Purchase Agreement Not Found");
            }
        }

    }
}