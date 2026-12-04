<%@ Page Language="C#" AutoEventWireup="true" CodeBehind="PaymentCollectionReport.aspx.cs" Inherits="ForestLake.BPS.Web.Reports.Test" Async="true" %>

<%@ Register Assembly="CrystalDecisions.Web, Version=13.0.3500.0, Culture=neutral, PublicKeyToken=692fbea5521e1304" Namespace="CrystalDecisions.Web" TagPrefix="CR" %>

<!DOCTYPE html>

<html xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <title></title>

     <script type="text/javascript" language="javascript" src="../Libraries/javascripts/jquery.min.js"></script> 

</head>
<body>
    <form id="form1" runat="server">
        <div>
            <CR:CrystalReportViewer ID="CrystalReportViewer1" runat="server" AutoDataBind="true"  />
        </div>
    </form>

   <script type="text/javascript">
        
        $(document).ready(function () {
            window.parent.isLoaded = true;

        });
       
    </script>
</body>
</html>
