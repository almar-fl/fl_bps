using ForestLake.CoreLib.Helpers;
using ForestLake.CoreLib.ViewModels;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using SelectPdf;
using System.Text;
using System.Web.Routing;
using ForestLake.BPS.Web.Utilities;
using System.Threading.Tasks;

namespace ForestLake.BPS.Web.Controllers
{
    public class PublicSiteDevMapController : Controller
    {
        // GET: PublicSiteDevMap
        public ActionResult Index()
        {
            return View();
        }
        public ActionResult ProjectSelection(string loc)
        {
            ViewBag.Location = loc;
            if (loc.IsSomething())
            {
                return View();
            }
            return Index();
        }


        public ActionResult SiteParks(string pc)
        {
            ViewBag.ProjectCode = pc;

            if (pc.IsSomething())
            {
                return View();
            }

            return RedirectToAction("Index");
        }

        public async Task<ActionResult> SiteDev(string pc, string lo)
        {
            ViewBag.ProjectCode = pc;
            ViewBag.LandOwnerCode = lo;

            if (pc.IsSomething())
            {
                //String url = String.Format("api/MapMapping/GetPhaseMapByProject?projectCode={0}&lo={1}", pc, lo);
                String url = String.Format("api/MapMapping/GetPhaseMapForViewing?pc={0}&lo={1}", pc, lo);
                if (lo.IsNothing())
                {
                    //url = String.Format("api/MapMapping/GetPhaseMapByProject?projectCode={0}", pc);
                    url = String.Format("api/MapMapping/GetPhaseMapForViewing?projectCode={0}", pc);

                }

                //SiteDevViewModel siteDevViewModel = await APIHandler.GetMapItem<SiteDevViewModel>(url);
                List<SiteDevViewModel> siteDevViewModel = await APIHandler.GetMapList<SiteDevViewModel>(url);
                if (siteDevViewModel.IsSomething() && siteDevViewModel.Any())
                {
                    ViewBag.MapPath = String.Format("{0}/FileStash/PhaseMap/{1}", WebAuthObject.MapApi, siteDevViewModel.FirstOrDefault().ImageName);
                    ViewBag.MappingList = siteDevViewModel.ToList();
                }
                else
                {
                    ViewBag.MapPath = String.Format("{0}/Content/Images/DefaultNoImage.jpg", WebAuthObject.MapApi);
                    ViewBag.MappingList = new List<SiteDevViewModel>();
                }

                return View();
            }

            return RedirectToAction("Index");
        }

        public async Task<ActionResult> LotSelection(string pc, string sid, Boolean isEstateLot = false, string lo = "")
        {
            ViewBag.SectorId = sid;
            ViewBag.ProjectCode = pc;
            ViewBag.LandOwner = lo;
            String sectorId = sid.Substring(0, 36);

            if (pc.IsSomething() && sid.IsSomething())
            {
                String url = String.Format("api/MapMapping/GetSectorMapForViewing?projectCode={0}&sector={1}&isEstateLot={2}", pc, sid, isEstateLot);
                String tempBlockOffUrl = String.Format("api/MapMapping/GetTempBlockOffListBySectorId?SectorId={0}", sectorId);

                List<LotSelectionViewModel> lotViewModel = await APIHandler.GetMapList<LotSelectionViewModel>(url);
                List<TempBlockOffViewModel> tempBlockOffModel = await APIHandler.GetTempBlockOffList<TempBlockOffViewModel>(tempBlockOffUrl);

                if (lotViewModel.IsSomething() && lotViewModel.Any())
                {
                    ViewBag.MapPath = String.Format("{0}/FileStash/SectorMap/{1}", WebAuthObject.MapApi, lotViewModel.FirstOrDefault().ImageName);
                    ViewBag.MappingList = lotViewModel.ToList();
                    ViewBag.TempBlockOffList = tempBlockOffModel.ToList();
                }
                else
                {
                    ViewBag.MapPath = String.Format("{0}/Content/Images/DefaultNoImage.jpg", WebAuthObject.MapApi);
                    ViewBag.MappingList = new List<SiteDevViewModel>();
                    ViewBag.TempBlockOffList = tempBlockOffModel.ToList();
                }

                return View();

            }

            return RedirectToAction("Index");

        }
    }
}