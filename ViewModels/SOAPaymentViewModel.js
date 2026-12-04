$(function () {

    var model = new Vue({
        el: '#SOApaymentContainer',
        data: {
            SOA: [],
            LASTPAYMENT: [],
            PANo: '',
            Project: '',
            TotalAmount: 0,
            TotalBalance: 0,
            PreviousBalance: 0,
            Prospect: '',
            APIURL: pscAPI,
            DueText: '',
            IsCancelled: false,
        },
        methods: {
            async GetSOADataPaymentExpress() {
                var params = app.getURLVariables(window);
                var bps_Id = params.Id;
                // var SiteCode = params.Site;

                try {
                    const response = await axios.get('../../api/Transaction/GetSOAFromSMS?Id=' + bps_Id);

                    // Use await to check if the contract is cancelled
                    await this.CheckIfContractIsCancelled(response.data.Project, response.data.PANo);

                    // Now use the `IsCancelled` value
                    if (!this.IsCancelled) {
                        if (app.notNullOrUndefined(response.data)) {
                            var startURL = window.location.protocol + '//' + window.location.host;
                            if (response.data.notfound) {
                                window.location.href = startURL + '/SoaPayment/Expired';
                            } else {
                                this.SOA = response.data.SOA;
                                this.LASTPAYMENT = response.data.LastPayment;

                                this.PANo = response.data.PANo;
                                this.Project = response.data.Project;
                                this.TotalAmount = response.data.SOA.TotalDue;
                                this.Prospect = response.data.SOA.ProspectId;
                                //this.PreviousBalance = response.data.PreviousBalance;                 
                                //$('#p_RemainingBalancePrev').val('0');
                                //$('#p_Penalty').val(this.SOA.Penalty);
                                if (response.data.IsPaid) {
                                    window.location.href = startURL + '/SoaPayment/Paid';
                                }
                            }
                        }
                    }
                } catch (error) {
                    console.error("Error fetching SOA data:", error);
                }
            },

            async CheckIfContractIsCancelled(project, paNo) {
                try {
                    const response = await axios.get(this.APIURL + "api/Reference/GetContractByPaNoProject2?paNumber=" + paNo + "&projectCode=" + project);
                    console.log(response.data);
                    this.IsCancelled = response.data.IsCancelled;

                } catch (error) {
                    console.error("Error checking if contract is cancelled:", error);
                }
            },
            DragonpayGcash: function () {
                this.PaymentChannel = "GCSH";
                //this.PaymentChannel = null;
                this.Dragonpay();
            },
            Dragonpay: function () {
                var paymentChannel = this.PaymentChannel;

                var param = {
                    PurchaseAgreementNumber: this.PANo,
                    ProjectCode: this.Project,
                    Amount: this.TotalAmount,
                    SOADueDate: this.SOA.DueDate,
                    ProspectId: this.Prospect
                };

                var startURL = window.location.protocol + '//' + window.location.host;

                axios.post('../../api/Transaction/DragonpaySOAPaymentExpress', param)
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
                            var amount = item.Amount.toFixed(2);
                            if (paymentChannel == "GCSH") {
                                amount = amount - 10;
                                amount = amount.toFixed(2);
                            }
                            console.log(amount);
                            var ccy = 'PHP';
                            var description = param.ProjectCode;
                            var email = '';
                            var param1 = 'SOA_EXPRESS';
                            var param2 = param.PurchaseAgreementNumber;
                            var digest = sha1(merchantid + ':' + txnid + ':' + amount + ':' + ccy + ':' + description + ':' + email + ':' + password);
                            window.location.href = dragonpayURL + '?merchantid=' + merchantid + '&txnid=' + txnid + '&amount=' + amount + '&ccy=' + ccy + '&description=' + description + '&email=' + email + '&param1=' + param1 + '&param2=' + param2 + '&procid=' + paymentChannel + '&digest=' + digest;
                        } else {
                            appNotifier.Show('error', 'Payment Failed', response.data.Messages);
                        }
                    });

            },
            Pesopay: function () {
   
                var param = {
                    PurchaseAgreementNumber: this.PANo,
                    ProjectCode: this.Project,
                    Amount: this.TotalAmount,
                    SOADueDate: this.SOA.DueDate,
                    ProspectId: this.Prospect
                };

                var startURL = window.location.protocol + '//' + window.location.host;

                axios.post('../../api/Transaction/SOAPaymentExpress', param)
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
                            $('#successUrl').val(startURL + '/SoaPayment/PesoPaySuccess?PaymentRef=' + data.PaymentRef);
                            $('#failUrl').val(startURL + '/SoaPayment/PesoPayFailed?PaymentRef=' + data.PaymentRef);
                            $('#cancelUrl').val(startURL + '/SoaPayment/PesoPayCancelled?PaymentRef=' + data.PaymentRef);
                            this.$refs.form.submit();
                        } else {
                            appNotifier.Show('error', 'Payment Failed', response.data.Messages);
                        }
                    });

            },
            Paypal_F: function () {

                var param = {
                    PurchaseAgreementNumber: this.PANo,
                    ProjectCode: this.Project,
                    Amount: this.TotalAmount,
                    SOADueDate: this.SOA.DueDate,
                    ProspectId: this.Prospect
                };

                axios.post('../../api/Transaction/SOAPaymentExpressPaypal', param)
                    .then(response => {
                        if (response.data.IsSuccessful) {
                            $('#loading-wrapper').fadeIn();

                            var result = response.data;


                            //console.log(result);


                            //$('#p_Amount').val(item.Amount);
                            $('#p_Amount').val(this.TotalAmount);
                            $("#p_Ref").val(result.OrderRef);
                            $("#p_LotDescription").val(this.SOA.LotDescription);
                            $('#p_PaymentFrom').val('SOA');

                            //console.log($('#p_Ref').val());
                            $('#paypalForm').submit();

                        } else {
                            appNotifier.Show('error', 'Payment Failed', response.data.Messages);
                        }
                    });

            }
        },
        mounted: function () {
            this.GetSOADataPaymentExpress();
        }
    });

});