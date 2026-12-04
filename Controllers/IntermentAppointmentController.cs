using ForestLake.BPS.Repository.Implementation;
using ForestLake.BPS.Repository.Interface;
using ForestLake.CoreLib.Helpers;
using ForestLake.CoreLib.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;

namespace ForestLake.BPS.Web.Controllers
{
    public class IntermentAppointmentController : BaseController
    {
        private readonly IUserRepository _userRepository;
        private readonly IAppConfigRepository _appConfigRepository;
        private readonly ICustomerRepository _customerRepository;

        public IntermentAppointmentController()
        {
            AppDbContext context = new AppDbContext();
            _userRepository = new UserRepository(context);
            _appConfigRepository = new AppConfigRepository(context);
            _customerRepository = new CustomerRepository(context);
        }

        public ActionResult Index()
        {
            return View();
        }

        public ActionResult RequestAppointment()
        {
            User user = _userRepository.GetById(WebAuthObject.AuthenticatedUser.UI);
            Customer customer = _customerRepository.GetById(user.Id);
            String projectCodes = String.Empty;
            String email = String.Empty;
            if (user.IsSomething())
            {
                projectCodes = user.ProjectCodes;
                email = customer.EmailAddress;
            }

            ViewBag.ProjectCodes = projectCodes;
            ViewBag.EmailAddress = email;

            //AppConfig configDiscount = _appConfigRepository.GetCode("DISCOUNT_PWD_SC");
            List<AppConfig> configDiscounts = _appConfigRepository.GetAll().ToList();
            decimal discountPercentage = 0;
            int daysRestriction = 30;

            if (configDiscounts.Any())
            {
                discountPercentage = configDiscounts.FirstOrDefault(t => t.Code == "DISCOUNT_PWD_SC").Value.AsDecimal();
                daysRestriction = configDiscounts.FirstOrDefault(t => t.Code == "INTERMENT_AT_NEED_RESTRICTION").Value.AsInt32();
            }

            ViewBag.PWDSCDiscountPercentage = discountPercentage;
            ViewBag.AtNeedDaysRestiction = daysRestriction;

            return View();
        }

        //public ActionResult RequestAppointment2()
        //{
        //    return View();
        //}

        public ActionResult ViewAppointment(int id)
        {
            ViewBag.Id = id;
            return View();
        }
    }
}