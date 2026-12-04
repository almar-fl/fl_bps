using ForestLake.BPS.Web.Models;
using ForestLake.BPS.Web.Utilities;
using ForestLake.CoreLib.Helpers;
using ForestLake.CoreLib.ViewModels;
using ForestLake.CoreLib.ViewModels.PMS;
using Microsoft.Reporting.WebForms;
using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using System.Linq;
using System.Threading.Tasks;
using System.Web;
using System.Web.UI;
using System.Web.UI.WebControls;

namespace ForestLake.BPS.Web.Reports
{
    public partial class OnlinePaymentCollection : System.Web.UI.Page
    {
        protected  void Page_Load(object sender, EventArgs e)
        {
       
        }

        protected async void Page_PreInit(object sender, EventArgs e)
        {
            if (!IsPostBack)
            {
                Session["collectionPayments"] = null;
            }

            if (Session["collectionPayments"].IsNothing())
            {
                Session["collectionPayments"] = await GetPayments();
            }

            var payments = (List<PaymentCollection>)Session["collectionPayments"];
            GenerateReport(payments);
        }
            protected void GenerateReport(List<PaymentCollection> payments)
        {
            var dateFrom = Request.QueryString["dF"].AsDateTime();
            var dateTo = Request.QueryString["dT"].AsDateTime();

            string projectCode;
            if (Request.QueryString["pc"].AsString() == "HO")
            {
                projectCode = "All site";
            }
            else
            {
                projectCode = Request.QueryString["pc"].AsString();
            }
            ReportParameter companyParameter = new ReportParameter("Project", projectCode);
            ReportParameter dFromParam = new ReportParameter("DateFrom", dateFrom.ToString());
            ReportParameter dToParam = new ReportParameter("DateTo", dateTo.ToString());
            ReportDataSource datasource = new ReportDataSource("CollectionDS", payments);

            OnlinePaymentReportViewer.ProcessingMode = ProcessingMode.Local;
            OnlinePaymentReportViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/OnlinePaymentCollection.rdlc");
            OnlinePaymentReportViewer.LocalReport.DataSources.Clear();
            OnlinePaymentReportViewer.LocalReport.DataSources.Add(datasource);
            OnlinePaymentReportViewer.LocalReport.SetParameters(new ReportParameter[] { companyParameter, dFromParam,dToParam });
            OnlinePaymentReportViewer.LocalReport.Refresh();

        }

        private async Task<List<PaymentCollection>> GetPayments()
        {
            var projectCode = Request.QueryString["pc"].AsString();
            var dateFrom = Request.QueryString["dF"].AsDateTime();
            var dateTo = Request.QueryString["dT"].AsDateTime();
            var status = Request.QueryString["sT"].AsString();
            var paymentType = Request.QueryString["pT"].AsString();
            var paymentOption = Request.QueryString["pO"].AsString();

            if (projectCode == "HO")
            {
                List<PMSProject> result = new List<PMSProject>();
                try
                {
                    String projectURL = "api/Reference/GetProjectsForMasterFile";
                    List<PMSProject> pMSProjects = await APIHandler.GetPMSList<PMSProject>(projectURL);
                    if (pMSProjects.Any())
                    {
                        result = pMSProjects.OrderBy(t => t.Code).ToList();
                    }
                }
                catch (Exception)
                {

                }
                List<PaymentCollection> paymentsResult = new List<PaymentCollection>();
                #region result
                foreach (var proj in result)
                {
                    if (proj.Code != "HO")
                    {
                        List<SqlParameter> parameters = new List<SqlParameter>();
                        SqlParameter projectParam = new SqlParameter("@projectCode", System.Data.SqlDbType.VarChar, 50);
                        projectParam.Value = proj.Code;
                        SqlParameter dateFromParam = new SqlParameter("@dateFrom", System.Data.SqlDbType.DateTime);
                        dateFromParam.Value = dateFrom;
                        SqlParameter dateToParam = new SqlParameter("@dateTo", System.Data.SqlDbType.DateTime);
                        dateToParam.Value = dateTo;

                        parameters.Add(projectParam);
                        parameters.Add(dateFromParam);
                        parameters.Add(dateToParam);

                        if (status.IsSomething())
                        {
                            SqlParameter statusParam = new SqlParameter("@status", System.Data.SqlDbType.VarChar, 10);
                            statusParam.Value = status;
                            parameters.Add(statusParam);
                        }

                        if (paymentType.IsSomething())
                        {
                            SqlParameter paymentTypeParam = new SqlParameter("@paymentFor", System.Data.SqlDbType.VarChar, 50);
                            paymentTypeParam.Value = paymentType;
                            parameters.Add(paymentTypeParam);
                        }

                        if (paymentOption.IsSomething())
                        {
                            SqlParameter paymentOptionParam = new SqlParameter("@paymentOpt", System.Data.SqlDbType.VarChar, 50);
                            paymentOptionParam.Value = paymentOption;
                            parameters.Add(paymentOptionParam);
                        }

                        List<PaymentCollection> payments = DbUtility.GetList<PaymentCollection>(parameters, "SPReport_PaymentCollections").ToList();



                        foreach (var item in payments)
                        {
                            if (item.ProspectId.ToString() != "00000000-0000-0000-0000-000000000000")
                            {
                                CustomerName customerN = await APIHandler.GetPMSItem<CustomerName>("api/Reference/GetProspectNameById?id=" + item.ProspectId + "&projectCode=" + item.ProjectCode);

                                if (customerN != null)
                                {
                                    item.CustomerName = customerN.SurName + ", " + customerN.FirstName + " " + customerN.MiddleName;

                                }

                            }
                            paymentsResult.Add(item);
                        }

                    }
                }
                return paymentsResult;
                #endregion
            }
            else
            {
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

                if (status.IsSomething())
                {
                    SqlParameter statusParam = new SqlParameter("@status", System.Data.SqlDbType.VarChar, 10);
                    statusParam.Value = status;
                    parameters.Add(statusParam);
                }

                if (paymentType.IsSomething())
                {
                    SqlParameter paymentTypeParam = new SqlParameter("@paymentFor", System.Data.SqlDbType.VarChar, 50);
                    paymentTypeParam.Value = paymentType;
                    parameters.Add(paymentTypeParam);
                }

                if (paymentOption.IsSomething())
                {
                    SqlParameter paymentOptionParam = new SqlParameter("@paymentOpt", System.Data.SqlDbType.VarChar, 50);
                    paymentOptionParam.Value = paymentOption;
                    parameters.Add(paymentOptionParam);
                }

                List<PaymentCollection> payments = DbUtility.GetList<PaymentCollection>(parameters, "SPReport_PaymentCollections").ToList();

                List<PaymentCollection> paymentsResult = new List<PaymentCollection>();

                foreach (var item in payments)
                {
                    if (item.ProspectId.ToString() != "00000000-0000-0000-0000-000000000000")
                    {
                        CustomerName customerN = await APIHandler.GetPMSItem<CustomerName>("api/Reference/GetProspectNameById?id=" + item.ProspectId + "&projectCode=" + item.ProjectCode);

                        if (customerN != null)
                        {
                            item.CustomerName = customerN.SurName + ", " + customerN.FirstName + " " + customerN.MiddleName;

                        }

                    }
                    paymentsResult.Add(item);
                }


                return paymentsResult;
            }




            //return payments;
        }
    }
}