<%@ Page Language="C#" AutoEventWireup="true" CodeBehind="OnlinePaymentCollection.aspx.cs" Inherits="ForestLake.BPS.Web.Reports.OnlinePaymentCollection" Async="true"  %>

<%@ Register TagPrefix="rsweb" Namespace="Microsoft.Reporting.WebForms" Assembly="Microsoft.ReportViewer.WebForms, Version=15.0.0.0, Culture=neutral, PublicKeyToken=89845dcd8080cc91" %>

<!DOCTYPE html>

<html xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <title></title>  
    <link href="../Content/bootstrap.css" rel="stylesheet" /> 
    <script type="text/javascript" language="javascript" src="../Libraries/javascripts/jquery.min.js"></script>
</head>
<body>
    <form id="form1" runat="server">
              <div class="row">
            <div class="col-lg-12 col-md-12 col-sm-12">
                <asp:ScriptManager ID="ScriptManager1" runat="server"></asp:ScriptManager>
                <rsweb:ReportViewer ID="OnlinePaymentReportViewer" runat="server" Width="100%" Height="100%" AsyncRendering="false"></rsweb:ReportViewer>
                </div>
                  </div>
    </form>
    <script language="javascript" type="text/javascript">
        ResizeReport();
        $(document).ready(function () {

            window.parent.isLoaded = true;

        });
        function ResizeReport() {
            var viewer = document.getElementById("<%= OnlinePaymentReportViewer.ClientID %>");
            var fixedtable = document.getElementById("OnlinePaymentReportViewer_fixedTable").getElementsByTagName('tbody')[0];;


            var window = document.documentElement.clientHeight;
            fixedtable.style.height = (window - 35) + "px";
            viewer.style.height = (window) + "px";
        }


        window.onresize = function resize() {
            ResizeReport();

        };
    </script>
 
</body>
</html>
