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
    public partial class CustomerListReport : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {

        }

        protected void Page_PreInit(object sender, EventArgs e)
        {
            if (!IsPostBack)
            {
                Session["customerList"] = null;
            }

            if (Session["customerList"].IsNothing())
            {
                Session["customerList"] = GetReportData();
            }

            var list = (List<CustomerList>)Session["customerList"];
            GenerateReport(list);
        }

        public void GenerateReport(List<CustomerList> reportData)
        {
            ReportDocument report = new ReportDocument();
            report.Load(Server.MapPath("~/Reports/OnlineCustomerListReport.rpt"));
            report.SetDataSource(reportData);


            CrystalReportViewer1.ReportSource = report;
            CrystalReportViewer1.ToolPanelView = CrystalDecisions.Web.ToolPanelViewType.None;
            CrystalReportViewer1.RefreshReport();

        }


        private List<CustomerList> GetReportData()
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


            List<CustomerList> customerLists = DbUtility.GetList<CustomerList>(parameters, "SPReport_CustomerList").ToList();

            if (!customerLists.Any())
            {
                customerLists = new List<CustomerList>();
                customerLists.Add(new CustomerList()
                {
                    FirstName = String.Empty,
                    LastName = String.Empty,
                    MobileNumber = String.Empty,
                    Category = String.Empty,
                    SocialMediaRegistration = String.Empty,
                    DateRegistered = DateTime.MinValue,
                    Address = String.Empty,
                    Site = String.Empty,
                    ProjectCode = projectCode,
                    DateFrom = dateFrom.ToString("MM/dd/yyyy"),
                    DateTo = dateTo.ToString("MM/dd/yyyy")
                });
            }

            return customerLists;
        }
    }
}