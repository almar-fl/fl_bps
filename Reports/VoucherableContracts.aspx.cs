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
    public partial class VoucherableContracts : System.Web.UI.Page
    {
        private readonly ICustomerRepository _customerRepository;
        private readonly IUserRepository _userRepository;

        public VoucherableContracts()
        {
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

            SqlParameter projectParam = new SqlParameter("@ProjectCode", System.Data.SqlDbType.VarChar, 50);
            projectParam.Value = projectCode;
            SqlParameter dateFromParam = new SqlParameter("@DateFrom", System.Data.SqlDbType.DateTime);
            dateFromParam.Value = dateFrom;
            SqlParameter dateToParam = new SqlParameter("@DateTo", System.Data.SqlDbType.DateTime);
            dateToParam.Value = dateTo;

            parameters.Add(projectParam);
            parameters.Add(dateFromParam);
            parameters.Add(dateToParam);

            List<VoucherableContractsList> contractLists = DbUtility.GetList<VoucherableContractsList>(parameters, "SPReport_VoucherableContractList").ToList();

            //Set Columns
            dt.Columns.Add("MerchantId");
            dt.Columns.Add("CreatedDate");
            dt.Columns.Add("Amount");
            dt.Columns.Add("Status");
            dt.Columns.Add("PaymentRef");
            dt.Columns.Add("PurchaseAgreementNumber");
            dt.Columns.Add("ProjectCode");
            dt.Columns.Add("NetCommission");
            dt.Columns.Add("CustomerFullName");
            dt.Columns.Add("AgentFullName");
            dt.Columns.Add("LotDescription");
            dt.Columns.Add("Address");


            foreach (var item in contractLists)
            {
                DataRow dataRow = dt.NewRow();
                dataRow["MerchantId"] = item.MerchantId;
                dataRow["CreatedDate"] = item.CreatedDateFormatted;
                dataRow["Amount"] = item.Amount;
                dataRow["Status"] = item.Status;
                dataRow["PaymentRef"] = item.PaymentRef;
                dataRow["PurchaseAgreementNumber"] = item.PurchaseAgreementNumber;
                dataRow["ProjectCode"] = item.ProjectCode;
                dataRow["NetCommission"] = item.NetCommission;
                dataRow["CustomerFullName"] = item.CustomerFullName;
                dataRow["AgentFullName"] = item.AgentFullName;
                dataRow["LotDescription"] = item.LotDescription;
                dataRow["Address"] = item.Address;

                dt.Rows.Add(dataRow);
            }


            return dt;
        }

        public void GenerateReport()
        {
            string reportPath = Server.MapPath("~/Reports/VoucherableContractsList.rdl");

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