$(function () {

    var model = new Vue({
        el: '#paymentOptionModel',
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
            TotalAmountDue: 0,
            SOAPayment: [],
            IsPayable: false,
            PaymentChannel: '',
            Email: '',
            AdvancePayment: 0,
            IsAdvancePayment: IsAdvancePayment,
        },
        methods: {
            GetCustomerInfo: function () {
                axios.get('../../api/Transaction/GetCustomer?userId=' + uid)
                    .then(response => {
                        //console.log(response.data)
                        var data = response.data;
                        this.Email = data.EmailAddress;
                    });
            },
            GetSOAData: function () {
                var params = app.getURLVariables(window);
                var cutOffDate = params.cutOffDate;
                var paNo = params.paNo;
                var projectCode = params.projectCode;
                var status = params.status;
                this.IsPayable = app.notNullOrUndefined(status) && app.stringNotNullorEmpty(status) && status.toLowerCase() == 'unpaid';
                axios.get('../../api/Transaction/GetSOADetailForPayment?cutOffDate=' + cutOffDate + '&paNo=' + paNo + '&projectCode=' + projectCode)
                    .then(response => {
                        var data = response.data;

                        //console.log(response.data);
                        //console.log(cutOffDate);

                        if (data.IsValid) {


                            //console.log(JSON.stringify(data, 1, 1));
                            
                            this.SOAHeader = data.SOAHeader;
                            this.SOAPastDue = data.SOAPastDue;

                            this.SOAHeader.PreviousMonthBalance = data.SOAHeader.PreviousMonthBalance;
                            this.SOAHeader.CurrentMAP = data.SOAHeader.CurrentMAP;
                            this.SOAHeader.Penalty = data.SOAHeader.Penalty;
                            this.TotalAmountDue = data.TotalAmountDue;
                            //console.log(this.SOAPastDue);
                            //console.log(this.SOAHeader);
                            //console.log(this.TotalAmountDue);
                            //console.log(data.TotalRemainingBalancePrevious);
                            //console.log(data.SOAHeader.Penalty);

                            $('#p_RemainingBalancePrev').val(data.TotalRemainingBalancePrevious);
                            $('#p_Penalty').val(data.SOAHeader.Penalty);
                            //console.log(this.TotalAmountDue);
                        }
                    });
            },
            GETSOATEST: function () {

                var params = app.getURLVariables(window);
                var cutOffDate = params.cutOffDate;
                var paNo = params.paNo;
                var projectCode = params.projectCode;
                var status = params.status;
                this.IsPayable = app.notNullOrUndefined(status) && app.stringNotNullorEmpty(status) && status.toLowerCase() == 'unpaid';
                

                axios.get('../../api/Transaction/GetSOAForDeatailTest?cutOffDate=' + cutOffDate + '&paNo=' + paNo + '&projectCode=' + projectCode)
                  .then(response => {
                      var data = response.data;
                      if (data.IsSuccessful) {

                          //console.log(JSON.stringify(data.Messages, 1, 1));

                          //console.log(data.IsSuccessful);
                      }
                      //console.log(data.IsSuccessful);
                  });
            },
            Pesopay: function () {
                var item = this.SOAHeader;
                var params = app.getURLVariables(window);
                var projectCode = params.projectCode;

                if (this.IsAdvancePayment) {
                    var cutoffdate = moment(params.cutOffDate);
                    item.DueDate = moment(cutoffdate).add(1, 'M');
                    if (this.AdvancePayment <= 0) {
                        appNotifier.Show('error', 'Payment Failed', 'Your Advance Payment cannot be equal to ₱0.00.');
                    }
                }

                var param = {
                    PurchaseAgreementNumber: item.PANo,
                    ProjectCode: projectCode,
                    Amount: this.TotalAmountDue,
                    SOADueDate: item.DueDate,
                    AdvancePayment: this.AdvancePayment
                };

                var startURL = window.location.protocol + '//' + window.location.host;


                if (this.IsAdvancePayment) {
                    var cutoffdate = moment(params.cutOffDate);
                    item.DueDate = moment(cutoffdate).add(1, 'M');

                    if (this.AdvancePayment > 0) {
                        axios.post('../../api/Transaction/SOAPayment', param)
                            .then(response => {
                                if (response.data.IsSuccessful) {
                                    $('#loading-wrapper').fadeIn();

                                    var data = response.data;

                                    //console.log(data.Amount);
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
                    }
                    else {
                        appNotifier.Show('error', 'Payment Failed', 'Your Advance Payment cannot be equal to ₱0.00.');
                    }
                }
                else {
                    axios.post('../../api/Transaction/SOAPayment', param)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                $('#loading-wrapper').fadeIn();

                                var data = response.data;

                                //console.log(data.Amount);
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
                }
            },
            Paypal_F: function () {
                var item = this.SOAHeader;
                var params = app.getURLVariables(window);
                var projectCode = params.projectCode;

                if (this.IsAdvancePayment) {
                    var cutoffdate = moment(params.cutOffDate);
                    item.DueDate = moment(cutoffdate).add(1, 'M');
                    if (this.AdvancePayment <= 0) {
                        appNotifier.Show('error', 'Payment Failed', 'Your Advance Payment cannot be equal to ₱0.00.');
                    }
                }

                var param = {
                    PurchaseAgreementNumber: item.PANo,
                    ProjectCode: projectCode,
                    Amount: this.TotalAmountDue,
                    SOADueDate: item.DueDate
                };
                console.log(param);
                axios.post('../../api/Transaction/SOAPaymentPaypal', param)
                    .then(response => {
                        if (response.data.IsSuccessful) {
                            $('#loading-wrapper').fadeIn();

                            var result = response.data;

      
                            //$('#p_Amount').val(item.Amount);
                            $('#p_Amount').val(result.Amount);
                            $("#p_Ref").val("testref");                           
                            $("#p_LotDescription").val(item.LotDescription);
                            $('#p_PaymentFrom').val('SOA');

                            console.log($('#p_PaymentFrom').val());
                            console.log(result.OrderRef);
                            console.log(result.Amount);

                            //console.log($('#p_Ref').val());
                            //$('#paypalForm').submit();

                        } else {
                            appNotifier.Show('error', 'Payment Failed', response.data.Messages);
                        }
                    });

            },
            //Dragonpay Payment Channels

            //OnlineBanking
            DragonpayBDO: function () {
                this.PaymentChannel = "BDO";
                this.Dragonpay();
            },
            DragonpayBPI: function () {
                this.PaymentChannel = "BPIA";
                this.Dragonpay();
            },
            DragonpayAUB: function () {
                this.PaymentChannel = "AUB";
                this.Dragonpay();
            },
            DragonpayMetrobank: function () {
                this.PaymentChannel = "MBTC";
                this.Dragonpay();
            },
            DragonpayLandbank: function () {
                this.PaymentChannel = "LBPA";
                this.Dragonpay();
            },
            DragonpayMaybank: function () {
                this.PaymentChannel = "MAYB";
                this.Dragonpay();
            },
            DragonpayPSBank: function () {
                this.PaymentChannel = "PSB";
                this.Dragonpay();
            },
            DragonpayRCBC: function () {
                this.PaymentChannel = "RCBC";
                this.Dragonpay();
            },
            DragonpayUnionbank: function () {
                this.PaymentChannel = "UBPB";
                this.Dragonpay();
            },
            DragonpayUCPB: function () {
                this.PaymentChannel = "UCPB";
                this.Dragonpay();
            },
            DragonpayChinabank: function () {
                this.PaymentChannel = "CBCB";
                this.Dragonpay();
            },

            //OverTheCounter Bank
            DragonpayBDOOTC: function () {
                this.PaymentChannel = "BDOX";
                this.Dragonpay();
            },
            DragonpayBPIOTC: function () {
                this.PaymentChannel = "BPXB";
                this.Dragonpay();
            },
            DragonpayMetrobankOTC: function () {
                this.PaymentChannel = "MBXB";
                this.Dragonpay();
            },
            DragonpayChinabankOTC: function () {
                this.PaymentChannel = "CBXB";
                this.Dragonpay();
            },
            DragonpayEastWestbankOTC: function () {
                this.PaymentChannel = "EWXB";
                this.Dragonpay();
            },
            DragonpayLandbankOTC: function () {
                this.PaymentChannel = "LBXB";
                this.Dragonpay();
            },
            DragonpayPNBOTC: function () {
                this.PaymentChannel = "PNXB";
                this.Dragonpay();
            },
            DragonpayRCBCOTC: function () {
                this.PaymentChannel = "RCXB";
                this.Dragonpay();
            },
            DragonpayRobinsonsOTC: function () {
                this.PaymentChannel = "RSBB";
                this.Dragonpay();
            },
            DragonpayUnionbankOTC: function () {
                this.PaymentChannel = "UBXB";
                this.Dragonpay();
            },
            DragonpayUCPBOTC: function () {
                this.PaymentChannel = "UCXB";
                this.Dragonpay();
            },

            //OverTheCounter Non-Bank
            Dragonpay711: function () {
                this.PaymentChannel = "711";
                this.Dragonpay();
            },
            DragonpayBayadCenter: function () {
                this.PaymentChannel = "BAYD";
                this.Dragonpay();
            },
            DragonpayCebuana: function () {
                this.PaymentChannel = "CEBL";
                this.Dragonpay();
            },
            DragonpayECPay: function () {
                this.PaymentChannel = "ECPY";
                this.Dragonpay();
            },
            DragonpayGcash: function () {
                this.PaymentChannel = "GCSH";
                this.Dragonpay();
            },
            DragonpayLBC: function () {
                this.PaymentChannel = "LBC";
                this.Dragonpay();
            },
            DragonpaySM: function () {
                this.PaymentChannel = "SMR";
                this.Dragonpay();
            },
            DragonpayRobinsons: function () {
                this.PaymentChannel = "RDS";
                this.Dragonpay();
            },
            DragonpayMLhuillier: function () {
                this.PaymentChannel = "MLH";
                this.Dragonpay();
            },

            //E-Wallet
            DragonpayGcash: function () {
                this.PaymentChannel = "GCSH";
                this.Dragonpay();
            },
            DragonpayGrabPay: function () {
                this.PaymentChannel = "GRPY";
                this.Dragonpay();
            },
            DragonpayPaymaya: function () {
                this.PaymentChannel = "PYMY";
                this.Dragonpay();
            },
            DragonpayShopeepay: function () {
                this.PaymentChannel = "SPAY";
                this.Dragonpay();
            },
            Dragonpay: function () {
                var paymentChannel = this.PaymentChannel;
                var item = this.SOAHeader;
                var params = app.getURLVariables(window);
                var projectCode = params.projectCode;

                //var x = item.CurrentMAP;
                //x = x.replace(/,/g, '');
                //var y = item.Penalty;
                //y = y.replace(/,/g, '');
                //var payAmount = parseFloat(x) + parseFLoat(y);

                var param = {
                    PurchaseAgreementNumber: item.PANo,
                    ProjectCode: projectCode,
                    Amount: this.TotalAmountDue,
                    SOADueDate: item.DueDate,
                    AdvancePayment: this.AdvancePayment
                };

                var startURL = window.location.protocol + '//' + window.location.host;

                if (this.IsAdvancePayment) {
                    var cutoffdate = moment(params.cutOffDate);
                    item.DueDate = moment(cutoffdate).add(1, 'M');

                    if (this.AdvancePayment > 0) {
                        axios.post('../../api/Transaction/DragonpaySOAPayment', param)
                            .then(response => {
                                if (response.data.IsSuccessful) {

                                    $('#loading-wrapper').fadeIn();

                                    var item = response.data;
                                    //Test Account
                                    //var merchantid = 'FLDI';
                                    //var password = 'aJ5wfJUdHevmHN8';
                                    //Live Account
                                    var merchantid = dragonpayUsername.toString();
                                    var password = dragonpayPassword.toString();
                                    var txnid = item.OrderRef.toString();
                                    var totalAmount = parseFloat(this.TotalAmountDue) + parseFloat(this.AdvancePayment);
                                    var amount = totalAmount.toFixed(2);
                                    if (paymentChannel == "GCSH") {
                                        amount = amount - 10;
                                        amount = amount.toFixed(2);
                                    }
                                    var ccy = 'PHP';
                                    var description = this.SOAHeader.LotDescription;
                                    var email = this.Email;
                                    var param1 = 'SOA';
                                    var param2 = paymentChannel;
                                    var digest = sha1(merchantid + ':' + txnid + ':' + amount + ':' + ccy + ':' + description + ':' + email + ':' + password);

                                    console.log(dragonpayURL + '?merchantid=' + merchantid + '&txnid=' + txnid + '&amount=' + amount + '&ccy=' + ccy + '&description=' + description + '&email=' + email + '&param1=' + param1 + '&param2=' + param2 + '&procid=' + paymentChannel + '&digest=' + digest);
                                    window.location.href = dragonpayURL + '?merchantid=' + merchantid + '&txnid=' + txnid + '&amount=' + amount + '&ccy=' + ccy + '&description=' + description + '&email=' + email + '&param1=' + param1 + '&param2=' + param2 + '&procid=' + paymentChannel + '&digest=' + digest;
                                } else {
                                    appNotifier.Show('error', 'Payment Failed', response.data.Messages);
                                }
                            });
                    }
                    else {
                        appNotifier.Show('error', 'Payment Failed', 'Your Advance Payment cannot be equal to ₱0.00.');
                    }
                }
                else {
                    axios.post('../../api/Transaction/DragonpaySOAPayment', param)
                        .then(response => {
                            if (response.data.IsSuccessful) {

                                $('#loading-wrapper').fadeIn();

                                var item = response.data;
                                //Test Account
                                //var merchantid = 'FLDI';
                                //var password = 'aJ5wfJUdHevmHN8';
                                //Live Account
                                var merchantid = dragonpayUsername.toString();
                                var password = dragonpayPassword.toString();
                                var txnid = item.OrderRef.toString();
                                var totalAmount = parseFloat(this.TotalAmountDue) + parseFloat(this.AdvancePayment);
                                var amount = totalAmount.toFixed(2);
                                if (paymentChannel == "GCSH") {
                                    amount = amount - 10;
                                    amount = amount.toFixed(2);
                                }
                                var ccy = 'PHP';
                                var description = this.SOAHeader.LotDescription;
                                var email = this.Email;
                                var param1 = 'SOA';
                                var param2 = paymentChannel;
                                var digest = sha1(merchantid + ':' + txnid + ':' + amount + ':' + ccy + ':' + description + ':' + email + ':' + password);
                                window.location.href = dragonpayURL + '?merchantid=' + merchantid + '&txnid=' + txnid + '&amount=' + amount + '&ccy=' + ccy + '&description=' + description + '&email=' + email + '&param1=' + param1 + '&param2=' + param2 + '&procid=' + paymentChannel + '&digest=' + digest;
                            } else {
                                appNotifier.Show('error', 'Payment Failed', response.data.Messages);
                            }
                        });
                }
            },
            Office: function () {
                var item = this.SOAHeader;
                var params = app.getURLVariables(window);
                var projectCode = params.projectCode;

                //var x = item.CurrentMAP;
                //x = x.replace(/,/g, '');
                //var y = item.Penalty;
                //y = y.replace(/,/g, '');
                //var payAmount = parseFloat(x) + parseFLoat(y);

                var param = {
                    PurchaseAgreementNumber: item.PANo,
                    ProjectCode: projectCode,
                    Amount: this.TotalAmountDue,
                    SOADueDate: item.DueDate,
                    AdvancePayment: this.AdvancePayment
                };


                if (this.IsAdvancePayment) {
                    var cutoffdate = moment(params.cutOffDate);
                    item.DueDate = moment(cutoffdate).add(1, 'M');

                    if (this.AdvancePayment > 0) {
                        axios.post('../../api/Transaction/OfficeSOAPayment', param)
                            .then(response => {
                                if (response.data.IsSuccessful) {
                                    appNotifier.Show('success', 'Payment Success', response.data.Messages);

                                    setTimeout(function () {
                                        $('#loading-wrapper').fadeIn();
                                        window.location.href = "/Home/MyAccount"
                                    }, 1000);
                                } else {
                                    appNotifier.Show('error', 'Payment Failed', response.data.Messages);
                                }
                            });
                    }
                    else {
                        appNotifier.Show('error', 'Payment Failed', 'Your Advance Payment cannot be equal to ₱0.00.');
                    }
                }
                else {
                    axios.post('../../api/Transaction/OfficeSOAPayment', param)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                appNotifier.Show('success', 'Payment Success', response.data.Messages);

                                setTimeout(function () {
                                    $('#loading-wrapper').fadeIn();
                                    window.location.href = "/Home/MyAccount"
                                }, 1000);
                            } else {
                                appNotifier.Show('error', 'Payment Failed', response.data.Messages);
                            }
                        });
                }
            }
        },
        mounted: function () {
            this.GetCustomerInfo();
            this.GetSOAData();
        }
    });



})