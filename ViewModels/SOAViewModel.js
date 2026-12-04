$(function () {

    var model = new Vue({
        el: '#soaModel',
        data: {
            //APIURL: 'http://localhost:51470/',
            APIURL: pscAPI,
            SOAHeader: {
                FullName: '',
                ContactNo: '',
                FullAddress: '',
                CollectorName: '',
                PANo: '',
                LotDescription: '',
                NTP2: 0,
                ContractDate: '',
                PaymentPlan: '',
                PrincipalBalance: 0,
                CurrentMAP: 0,
                PreviousMonthBalance: 0,
                MAP: 0,
                DueDate: '',
                Penalty: 0,
                TransactionType: '',
                CutOffDate: ''
            },
            SOAPastDue: {
                PreviousMonthDue: 0,
                PreviousPayments: 0,
                TotalInterest: 0,
                TotalPrincipal: 0,
                PreviousMonthDueFormatted: '0',
                PreviousPaymentsFormatted: '0',
            },
            SOAPayment: [],
            ListPayments: [],
            IsPayable: false,
            IsFirstNotice: true,
            PrincipalBalance: 0,
            TotalRemainingBalance: 0,
            TotalAmountDue: 0,
            TotalRemainingBalancePrevious: 0,
            NetComm: 0,
            NoticeText: 'FIRST NOTICE',
            ReminderText: 'PAYMENT DUE REMINDER',
            ProjectAddress: '-',
            ProjectContactNo: '-',
            DueText: ''
        },
        methods: {
            GetSOAData: function () {
                var params = app.getURLVariables(window);
                var cutOffDate = params.cutOffDate;
                var paNo = params.paNo;
                var projectCode = params.projectCode;
                var status = params.status;
                this.IsPayable = app.notNullOrUndefined(status) && app.stringNotNullorEmpty(status) && status.toLowerCase() == 'unpaid';

                axios.get('../../api/Transaction/GetSOADetails?cutOffDate=' + cutOffDate + '&paNo=' + paNo + '&projectCode=' + projectCode)     
                    .then(response => {
                        var data = response.data;
                        if (data.IsValid) {
                            console.log(data);
                            this.SOAHeader = data.SOAHeader;
                            this.SOAPastDue = data.SOAPastDue;
                            this.SOAPayment = data.SOAPayments;

                            this.DueText = moment(data.SOAHeader.CutOffDate).add(1, 'days').format('ll') + ' - ' + moment(data.SOAHeader.CutOffDate).add(1, 'month').format('ll');

                            this.PrincipalBalance = data.PrincipalBalance;
                            this.TotalRemainingBalance = data.TotalRemainingBalance;
                            this.TotalAmountDue = data.TotalAmountDue;
                            this.TotalRemainingBalancePrevious = data.TotalRemainingBalancePrevious;
                            this.NetComm = data.NetComm;

                            if (app.notNullOrUndefined(data.SOAHeader) && app.notNullOrUndefined(data.SOAPayments)) {
                                if (data.SOAPayments.length > 0) {
                                    var lastPaymentDate = data.SOAPayments[0].ORDate;
                                    this.IsFirstNotice = (moment(model.SOAHeader.cutOffDate).diff(moment(lastPaymentDate), 'months') <= 1);
                                } else {
                                    this.IsFirstNotice = false;
                                }
                            }

                            //Uncomment if there is already final notice

                            //if (!this.IsFirstNotice && data.PrincipalBalance > 0) {
                            //    this.NoticeText = "FINAL NOTICE";
                            //    this.ReminderText = "NOTICE OF CANCELLATION";
                            //} else 

                            if (data.PrincipalBalance <= 0) {
                                this.ReminderText = "FULLY PAID";
                                this.NoticeText = "";
                            }

                            var project = data.Project;
                            var province = project.Province;
                            var townCity = project.TownOrCity;
                            var district = project.District;
                            var barangay = project.Barangay;
                            var street = project.Street;

                            var contact1 = project.ContactNumberOne;
                            var contact2 = project.ContactNumberTwo;
                            var contact3 = project.ContactNumberThree;

                            if (app.notNullOrUndefined(district) && app.stringNotNullorEmpty(district)) {
                                this.ProjectAddress = street + ', ' + barangay + ', ' + townCity + ', ' + district + ', ' + province;
                            } else {
                                this.ProjectAddress = street + ', ' + barangay + ', ' + townCity + ', ' + province;
                            }

                            if (app.notNullOrUndefined(contact1) && app.stringNotNullorEmpty(contact1)) {
                                this.ProjectContactNo = contact1;
                            }
                            if (app.notNullOrUndefined(contact2) && app.stringNotNullorEmpty(contact2) && this.ProjectContactNo != "-") {
                                this.ProjectContactNo = this.ProjectContactNo + ' and ' + contact2;
                            }
                            if (app.notNullOrUndefined(contact3) && app.stringNotNullorEmpty(contact3) && this.ProjectContactNo != "-") {
                                this.ProjectContactNo = this.ProjectContactNo + ' and ' + contact3;
                            }

                        } else {
                            //window.location.href = "/Public/Unauthorized";
                        }
                    });
            },
            Pay: function () {
                var item = this.SOAHeader;
                var params = app.getURLVariables(window);
                var projectCode = params.projectCode;

                var param = {
                    PurchaseAgreementNumber: item.PANo,
                    ProjectCode: projectCode,
                    Amount: this.TotalAmountDue,
                    SOADueDate: item.CutOffDate
                };

          
                var startURL = window.location.protocol + '//' + window.location.host;

                axios.post('../../api/Transaction/SOAPayment', param)
                    .then(response => {
                        if (response.data.IsSuccessful) {
                            $('#loading-wrapper').fadeIn();

                            var data = response.data;

                            $('#merchantId').val(data.MerchantId);
                            $('#amount').val(data.Amount);
                            $('#orderRef').val(data.OrderRef);
                            $('#currCode').val(data.CurrCode);
                            $('#mpsMode').val(data.MPSMode);
                            $('#payType').val(data.PayType);
                            $('#lang').val(data.Language);
                            $('#payMethod').val(data.PayMethod);
                            $('#secureHash').val(data.SecureHash);

                            $('#successUrl').val(startURL + '/Payment/Success');
                            $('#failUrl').val(startURL + '/Payment/Cancelled');
                            $('#cancelUrl').val(startURL + '/Payment/Failed');
                            this.$refs.form.submit();
                        } else {
                            appNotifier.Show('error', 'Payment Failed', response.data.Messages);
                        }
                    });

            },
            ComputeToPay: function () {
                var totalPrevious = 0;
                var totalCurrent = 0;
                var total = 0;

                var soaPastDue = this.SOAPastDue;
                var soaHeader = this.SOAHeader;

                var penalty = soaHeader.Penalty.toString().replace(",", "");
                var currentMap = soaHeader.CurrentMAP.toString().replace(",", "");

                totalPrevious = soaPastDue.PreviousMonthDue - soaPastDue.PreviousPayments;
                totalCurrent = parseFloat(currentMap) + parseFloat(penalty);

                total = totalPrevious + totalCurrent;

                return isNaN(total) ? 0 : total;
            },
            ComputeTotalRemainingBalancePrevious: function () {
                var total = 0;

                var soaPastDue = this.SOAPastDue;

                total = soaPastDue.PreviousMonthDue - soaPastDue.PreviousPayments;

                if (total < 0) {
                    total = 0;
                }

                this.TotalRemainingBalancePrevious = (isNaN(total) ? 0 : total);
            },
            ComputeTotalAmountDue: function () {
                var totalPrevious = 0;
                var totalCurrent = 0;
                var total = 0;

                var soaPastDue = this.SOAPastDue;
                var soaHeader = this.SOAHeader;

                var penalty = soaHeader.Penalty.toString().replace(",", "");
                var currentMap = soaHeader.CurrentMAP.toString().replace(",", "");

                totalPrevious = soaPastDue.PreviousMonthDue - soaPastDue.PreviousPayments;
                if (totalPrevious < 0) {
                    totalPrevious = 0;
                }
                totalCurrent = parseFloat(currentMap) + parseFloat(penalty);

                total = totalPrevious + totalCurrent;
                total = total < 0 ? 0 : total;

                this.TotalAmountDue = isNaN(total) ? 0 : total;
            },
            ComputeTotalRemainingBalance: function () {
                var soaPastDue = this.SOAPastDue;
                var total = 0;
                var principalPayment = 0;
                var interestPayment = 0;
                var totalPrincipal = 0;
                var totalInterest = 0;

                if (this.SOAPayment.length > 0) {
                    var soaPayments = Enumerable.From(this.SOAPayment);
                    principalPayment = soaPayments.Sum(function (x) {
                        return x.Principal;
                    });
                    interestPayment = soaPayments.Sum(function (x) {
                        return x.Interest;
                    });
                }

                totalPrincipal = soaPastDue.TotalPrincipal - principalPayment;
                totalInterest = soaPastDue.TotalInterest - interestPayment;

                total = totalPrincipal + totalInterest;
                total = total < 0 ? 0 : total;

                this.TotalRemainingBalance = isNaN(total) ? 0 : total;
            },
            ComputePrincipalBalance: function () {
                var ntp2 = this.SOAHeader.NTP2.toString().replace(",", "");
                var principalPayment = 0;
                if (this.SOAPayment.length > 0) {
                    var soaPayments = Enumerable.From(this.SOAPayment);
                    principalPayment = soaPayments.Sum(function (x) {
                        return x.Principal;
                    });
                }

                var total = ntp2 - principalPayment;
                total = total < 0 ? 0 : total;

                this.PrincipalBalance = (isNaN(total) ? 0 : total);
            }
        },
        mounted: function () {
            this.GetSOAData();

        },

    });



})