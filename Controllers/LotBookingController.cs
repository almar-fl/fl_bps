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
using ForestLake.CoreLib.Models;
using ForestLake.BPS.Repository.Interface;
using ForestLake.BPS.Repository.Implementation;
using ForestLake.CoreLib.ViewModels.PMS;

namespace ForestLake.BPS.Web.Controllers
{

    public class LotBookingController : BaseController
    {
        private readonly ICartRepository _CartRepository;
        private readonly ITempLotTransactionRepository _tempLotTransactionRepository;
        private readonly ICustomerRepository _customerRepository;
        public LotBookingController()
        {
            AppDbContext context = new AppDbContext();
            _CartRepository = new CartRepository(context);
            _tempLotTransactionRepository = new TempLotTransactionRepository(context);
            _customerRepository = new CustomerRepository(context);
        }
        //private PayPal.Api.Payment payment;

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
            ViewBag.isEstateLot = isEstateLot;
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

                var cartModel = _CartRepository.GetCartByCustomerId(WebAuthObject.AuthenticatedUser.UI);


                List<LotViewModel> listView = new List<LotViewModel>();

                if (cartModel != null)
                {
                    foreach(var item in cartModel.CartDetails)
                    {
                        TempLotTransaction tempLotTransaction = _tempLotTransactionRepository.GetById(item.TempLotTransactionId);

                        if (tempLotTransaction != null)
                        {
                            if (tempLotTransaction.ExpirationDate > DateTime.Now)
                            {
                                string lotInfoURL = String.Format("api/Reference/GetLot?id={0}&projectCode={1}", tempLotTransaction.LotId + "_" + tempLotTransaction.LotKey, pc);
                                LotViewModel lotData = await APIHandler.GetPMSItem<LotViewModel>(lotInfoURL);
                                listView.Add(lotData);
                            }
                        }
                    }
                    CartViewModel cartViewModel = new CartViewModel
                    {
                        Lots = listView,
                        LotCount = listView.Count().ToString()
                    };
                    return View(cartViewModel);
                }
                return View();

            }


            return RedirectToAction("Index");
        }

   
        public ActionResult BookLot(string pc)
        {
            if (HttpContext.Request.Browser.Type.Contains("Chrome"))
            {
                ViewBag.Browser = "Google Chrome";
            }
            else if (HttpContext.Request.Browser.Type.Contains("Firefox"))
            {
                ViewBag.Browser = "Firefox";
            }
            else if (HttpContext.Request.Browser.Type.Contains("IE"))
            {
                ViewBag.Browser = "Internet Explorer";
            }
            else if (HttpContext.Request.Browser.Type.Contains("Safari"))
            {
                ViewBag.Browser = "Safari";
            }
            else if (HttpContext.Request.Browser.Type.Contains("Opera"))
            {
                ViewBag.Browser = "Opera";
            }
            else
            {
                ViewBag.Browser = "Others";
            }

            ViewBag.Ip = HttpContext.Request.UserHostAddress;
            Customer customer = new Customer();
            customer = _customerRepository.GetById(WebAuthObject.AuthenticatedUser.UI);

            ViewBag.EmailAddress = customer.EmailAddress;
            //ViewBag.LotIdKey = lotIdKey;
            ViewBag.ProjectCode = pc;

            if (pc.IsSomething())
            {
                return View();
            }

            return RedirectToAction("Index");
        }

    }
}