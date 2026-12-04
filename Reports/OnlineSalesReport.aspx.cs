using CrystalDecisions.CrystalReports.Engine;
using ForestLake.BPS.Web.Models;
using ForestLake.BPS.Web.Utilities;
using ForestLake.CoreLib.Helpers;
using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using System.Linq;
using System.Web;
using System.Web.UI;
using System.Web.UI.WebControls;

namespace ForestLake.BPS.Web.Reports
{
    public partial class OnlineSalesReport : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {

        }

        protected void Page_PreInit(object sender, EventArgs e)
        {
            if (!IsPostBack)
            {
                Session["salesReportList"] = null;
            }

            if (Session["salesReportList"].IsNothing())
            {
                Session["salesReportList"] = GetReportData();
            }

            var list = (List<Models.OnlineSales>)base.Session["salesReportList"];
            GenerateReport(list);
        }

        public void GenerateReport(List<Models.OnlineSales> payments)
        {
            ReportDocument report = new ReportDocument();
            report.Load(Server.MapPath("~/Reports/SalesReport.rpt"));
            report.SetDataSource(payments);


            CrystalReportViewer1.ReportSource = report;
            CrystalReportViewer1.ToolPanelView = CrystalDecisions.Web.ToolPanelViewType.None;
            CrystalReportViewer1.RefreshReport();

        }


        private List<Models.OnlineSales> GetReportData()
        {
            var projectCode = Request.QueryString["pc"].AsString();
            var dateFrom = Request.QueryString["dF"].AsDateTime();
            var dateTo = Request.QueryString["dT"].AsDateTime();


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


            List<Models.OnlineSales> reportData = DbUtility.GetList<Models.OnlineSales>(parameters, "SPReport_SalesReport").ToList();

            //if (!customerLists.Any())
            //{
            //    customerLists = new List<CustomerList>();
            //    customerLists.Add(new CustomerList()
            //    {
            //        FirstName = String.Empty,
            //        LastName = String.Empty,
            //        MobileNumber = String.Empty,
            //        Category = String.Empty,
            //        SocialMediaRegistration = String.Empty,
            //        DateRegistered = DateTime.MinValue,
            //        Address = String.Empty,
            //        Site = String.Empty,
            //        ProjectCode = projectCode,
            //        DateFrom = dateFrom.ToString("MM/dd/yyyy"),
            //        DateTo = dateTo.ToString("MM/dd/yyyy")
            //    });
            //}

            return reportData;
        }
    }
}