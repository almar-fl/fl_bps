$(function () {
    var model = new Vue({
        el: '#ReIssueTransactionReceiptModel',
        data: {
            OrderRef:'',
        },
        methods: {
            ReIssuePABAF: function () {                
                window.location.replace("/HeadOffice/Administration/ReIssueTransactionReceipt?orderRef=" + this.OrderRef);
                $('#loading-wrapper').fadeIn();
            }
        },
        mounted: function () {
            $('#loading-wrapper').fadeOut();
        }
    });

})