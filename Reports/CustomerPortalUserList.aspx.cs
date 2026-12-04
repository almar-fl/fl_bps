using ForestLake.BPS.Web.Models;
using ForestLake.BPS.Web.Utilities;
using ForestLake.CoreLib.Helpers;
using ForestLake.CoreLib.ViewModels;
using ForestLake.CoreLib.ViewModels.PMS;
using Microsoft.Reporting.WebForms;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.UI;
using System.Web.UI.WebControls;
using System.Net;
using System.IO;
using System.Data;
using ForestLake.BPS.Repository.Interface;
using ForestLake.BPS.Repository.Implementation;
using ForestLake.CoreLib.Models;
using iTextSharp.text.pdf.qrcode;
using Microsoft.Owin;
using Microsoft.ReportingServices.ReportProcessing.ReportObjectModel;
using System.Data.SqlClient;
using CrystalDecisions.Web;



namespace ForestLake.BPS.Web.Reports
{
    public partial class CustomerPortalUserList : System.Web.UI.Page
    {
        private readonly ICustomerRepository _customerRepository;
        private readonly IUserRepository _userRepository;

        public CustomerPortalUserList(){
            AppDbContext context = new AppDbContext();
            _customerRepository = new CustomerRepository(context);
            _userRepository = new UserRepository(context);
        }

        protected void Page_Load(object sender, EventArgs e)
        {
        }
        protected void Page_PreInit(object sender, EventArgs e)
        {
            GenerateReport();
        }
        private DataTable GetReportData()
        {
            var projectCode = Request.QueryString["pc"].AsString();
            var dateFrom = Request.QueryString["dF"].AsDateTime();
            var dateTo = Request.QueryString["dT"].AsDateTime();

            DataTable dt = new DataTable("DataSet1");

            List<SqlParameter> parameters = new List<SqlParameter>();

            SqlParameter projectParam = new SqlParameter("@projectCode", System.Data.SqlDbType.VarChar, 50);
            projectParam.Value = projectCode;
            SqlParameter dateFromParam = new SqlParameter("@dateFrom", System.Data.SqlDbType.DateTime);
            dateFromParam.Value = dateFrom;
            SqlParameter dateToParam = new SqlParameter("@dateTo", System.Data.SqlDbType.DateTime);
            dateToParam.Value = dateTo;

            parameters.Add(projectParam);
            parameters.Add(dateFromParam);
            parameters.Add(dateToParam);

            List<CustomerList> customerLists = DbUtility.GetList<CustomerList>(parameters, "SPReport_CustomerList").ToList();

            //Set Columns
            dt.Columns.Add("Full Name");
            dt.Columns.Add("Mobile Number");
            dt.Columns.Add("Email Address");
            dt.Columns.Add("Date Registered");
            dt.Columns.Add("Category");


            foreach (var item in customerLists)
            {
                DataRow dataRow = dt.NewRow();
                dataRow["Full Name"] = String.Format("{0} {1}", item.FirstName, item.LastName);
                dataRow["Mobile Number"] = item.MobileNumber;
                dataRow["Email Address"] = item.EmailAddress;
                dataRow["Date Registered"] = item.DateRegistered.ToString("MM/dd/yyyy");
                dataRow["Category"] = item.Category;
                dt.Rows.Add(dataRow);
            }


            return dt;
        }

        public void GenerateReport()
        {
            string reportPath = Server.MapPath("~/Reports/CustomerPortalUserList.rdl");

            using (FileStream fs = new FileStream(reportPath, FileMode.Open))
            {
                ReportViewer1.LocalReport.LoadReportDefinition(fs);

                // Clear previous data sources
                ReportViewer1.LocalReport.DataSources.Clear();

                // Add new data source
                var dataTable = GetReportData();
                ReportDataSource rds = new ReportDataSource("DataSet1", dataTable); // Ensure the name matches
                ReportViewer1.LocalReport.DataSources.Add(rds);

                // Refresh the report
                ReportViewer1.LocalReport.Refresh();
            }
        }
    }
}