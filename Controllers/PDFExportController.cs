using ForestLake.BPS.Repository.Implementation;
using ForestLake.BPS.Repository.Interface;
using ForestLake.CoreLib.Helpers;
using ForestLake.CoreLib.Models;
using ForestLake.CoreLib.ViewModels;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;

namespace ForestLake.BPS.Web.Controllers
{
    public class PDFExportController : BaseController
    {
        private readonly IIntermentAppointmentRepository _intermentAppointmentRepository;

        public PDFExportController()
        {
            AppDbContext context = new AppDbContext();
            _intermentAppointmentRepository = new IntermentAppointmentRepository(context);
        }

        public ActionResult ExportCasketForm(int id)
        {
            CasketFormViewModel model = new CasketFormViewModel();

            IntermentAppointment intermentAppointment = _intermentAppointmentRepository.GetById(id);

            if (intermentAppointment.IsSomething())
            {
                model = new CasketFormViewModel(intermentAppointment);
                model.AppointmentDateTime = String.Format("{0} {1}", intermentAppointment.DateOfAppointment.ToString("MMM dd, yyyy"), intermentAppointment.TimeOfAppointment);
            };

            return View(model);
        }

        public ActionResult ExportIntermentAppointmentDetailsForm(int id)
        {
            IntermentAppointmentDetailsViewModel model = new IntermentAppointmentDetailsViewModel();

            IntermentAppointment intermentAppointment = _intermentAppointmentRepository.GetById(id);

            if (intermentAppointment.IsSomething())
            {
                model = new IntermentAppointmentDetailsViewModel(intermentAppointment);
                model.AppointmentDateTime = String.Format("{0} {1}", intermentAppointment.DateOfAppointment.ToString("MMM dd, yyyy"), intermentAppointment.TimeOfAppointment);
                model.BalanceFormatted = model.Balance.ToString("#,##0.00");
            };
            return View(model);
        }
    }
}