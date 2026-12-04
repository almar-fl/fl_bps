<%@ Page Language="C#" AutoEventWireup="true" CodeBehind="VoucherableContracts.aspx.cs" Inherits="ForestLake.BPS.Web.Reports.VoucherableContracts" %>
<%@ Register Assembly="Microsoft.ReportViewer.WebForms" Namespace="Microsoft.Reporting.WebForms" TagPrefix="rsweb" %>

<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <title>Voucherable Contract List</title>
    <script type="text/javascript" language="javascript" src="../Libraries/javascripts/jquery.min.js"></script>
</head>
<body>
    <form id="form1" runat="server">
        <asp:ScriptManager ID="ScriptManager1" runat="server" />
        <div>
            <rsweb:ReportViewer ID="ReportViewer1" runat="server" Height="600px" Width="100%" ProcessingMode="Local" ReportPath="~/Reports/VoucherableContractsList.rdl"  EnableEventValidation="false" AsyncRendering="false"/>
        </div>
    </form>

    <script type="text/javascript">

        $(document).ready(function () {
            window.parent.isLoaded = true;

        });

    </script>
</body>
</html>



