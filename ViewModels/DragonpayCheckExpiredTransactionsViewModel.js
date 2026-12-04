$(function () {

    var model = new Vue({
        el: '#dragonpayModel',
        data: {
            Username: '',
            FirstName: '',
            LastName: '',
            MobileNo: '',
            DateOfBirth: '',
            ErrorModel: {
                Username: '',
                DateFrom: '',
                DateTo: '',
                DateFrom2: '',
                DateTo2: ''
            },
            ResultMessage: {
                IsSuccessful: false,
                Message: ''
            },
            Projects: [],
            IsSearch: true,
        },
        methods: {
            DataDismiss: function () {
                $('.dragonpay-success-container').fadeOut();
            },
            CheckExpiredDragonpayTransaction: function () {
                axios.get('../../api/Administration/CheckExpiredDragonpayTransaction')
                    .then(response => {
                        if (response.data.IsSuccessful == true) {     
                            var count = response.data.Count
                            alert("You have successfully updated " +count+" expired transactions")
                        }
                        else {
                            alert("Error")
                        }
                    });

            },
            CheckDragonpayLotBookingTransaction: function () {
                var DateFrom2 = $('#dateFrom2').val();
                var DateTo2 = $('#dateTo2').val();

                DateFrom2 = moment(DateFrom2);
                DateTo2 = moment(DateTo2);

                this.ErrorModel.DateFrom2 = DateFrom2.isValid() ? '' : 'Date From is not a valid date.';
                this.ErrorModel.DateTo2 = DateTo2.isValid() ? '' : 'Date To is not a valid date.'

                if (DateFrom2.isValid() && DateTo2.isValid()) {
                    this.ErrorModel.DateFrom2 = DateFrom2 > DateTo2 ? 'Date From cannot be greater than Date To.' : '';
                }

                var dateFrom = $('#dateFrom2').val();
                var dateTo = $('#dateTo2').val();
                axios.get('../../api/Administration/CheckDragonpayLotBookingTransaction?dateFrom=' + dateFrom + '&dateTo=' + dateTo)
                    .then(response => {
                        if (response.data.IsSuccessful == true) {     
                            var count = response.data.Count
                            alert("You have successfully updated " +count+" lot booking transactions")
                        }
                        else {
                            alert("Error")
                        }
                    });

            },
            CheckSuccessDragonpayTransaction: function () {
                var DateFrom = $('#dateFrom').val();
                var DateTo = $('#dateTo').val();

                DateFrom = moment(DateFrom);
                DateTo = moment(DateTo);

                this.ErrorModel.DateFrom = DateFrom.isValid() ? '' : 'Date From is not a valid date.';
                this.ErrorModel.DateTo = DateTo.isValid() ? '' : 'Date To is not a valid date.'

                if (DateFrom.isValid() && DateTo.isValid()) {
                    this.ErrorModel.DateFrom = DateFrom > DateTo ? 'Date From cannot be greater than Date To.' : '';
                }

                var datefrom = $('#dateFrom').val();
                var dateto = $('#dateTo').val();

                axios.get('../../api/Administration/CheckSuccessDragonpayTransaction?dateFrom=' + datefrom + '&dateTo=' + dateto)
                    .then(response => {
                        if (response.data.IsSuccessful == true) {     
                            var count = response.data.Count;
                            $('.dragonpay-success-container').fadeIn();
                            this.ResultMessage.IsSuccessful = response.data.IsSuccessful;
                            this.ResultMessage.Message = "You have successfully updated " + count + " paid transactions";
                        }
                        else {
                            this.ResultMessage.IsSuccessful = false;
                            this.ResultMessage.Message = "Error encountered.";
                        }
                    });

            },
        },
        mounted: function () {
            $('#dateFrom, #dateTo, #dateFrom2, #dateTo2').datepicker({
                changeMonth: true,
                changeYear: true
            });
            $('#dateFrom, #dateTo, #dateFrom2, #dateTo2').val(moment().format('L'))
            $('.date').mask('00/00/0000');
            $('#loading-wrapper').fadeOut();
        }
    });


})