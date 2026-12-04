
$(function () {
    var totalSteps = 2;
    var formData = new FormData();
    var model = new Vue({
        el: '#bookLotModel',
        data: {
            APIURL: 'https://system.forestlakeparks.com:8081/',
            //APIURL: pscAPI,
            //APIURL: 'http://localhost:51470/',
            HasAgreedToThePolicy: true,
            ProjectCode: pc,
            LotInfo: {
                NumberOfLots: 0,
                LotDescription: '',
                LotPrice: 0,
                LotPriceFormatted: '',
                OriginalLotPrice: '',
                DiscountDecimal: 0,
                DiscountFormatted: '',
                IsLawnLot: false,
                IsEstateLot: false,
            },
            CustomerInfo: {
                FirstName: '',
                MiddleName: '',
                LastName: '',
                Province: '',
                ProvinceIdKey: '',
                TownCity: '',
                TownCityIdKey: '',
                District: '',
                Barangay: '',
                BarangayIdKey: '',
                Street: '',
                EmailAddress: '',
                MobileNo: '',
                DateOfBirth: '',
                Occupation: '',
                CivilStatus: '',
                CivilStatusIdKey: '',
                Gender: '',
                Nationality: '',
                PostalAddressType: '',
                PostalAddressTypeIdKey: '',
                PaymentTermIdKey: '',
                AgentCode: '',
                DefaultAgentCode: '',
                Country: '',
                IsAgent: false,
            },
            ErrorModel: {
                IsAgentValid: true,
                IsPaymentTermsValid: true,
                IAcceptAndAgreeMessage: '',
                PaymentTermsErrorMessage: '',
                AdvancePaymentErrorMessage: '',
                AgentCodeMessage: '',
                IdMessage: ''
            },
            Dragonpay: {
                Gcash: false,
                Paymaya: false,
            },
            PaymentTerms: [],
            PaymentTermDetails: [],
            BillingDetails: [],
            AdvancePayment: 0,
            GrandTotal: 0,
            Remarks: '',
            AgentIdKey: '',
            AgentFullName: '',
            IsValid: true,
            IsAdvancePayment: false,
            HasAgent: false,
            HasDefaultAgent: false,
            FilteredPaymentPlans: [],
            CartListCheckOut: [],
            CartData: [],
            TotalPayment: 0,
            TotalAdvancePayment: 0,
            TotalDiscount: 0,
            PaymentChannel: '',
            MCFRes: 0,
            FileAttachmentLabel: 'Any government issued ID',
            ImagePreview: '../Content/Images/id-icon.png',
            HasImage: false,
            CustomerValidIdArray: [],
            HasCustomerId: false,
            HasExisitingCustomerId: false,
            VoucherCode: [],
            VoucherMessages: [],
            VoucherClass: [],
            DefaultVoucherCode: 'GNELAUNCH',
            UseWebcam: false,
            IsLaunchAccount: false,
            IsUsingLaunchAccount: IsLaunchAccountUser,
        },
        methods: {
            SamplePost: function () {
                axios.post(url, param)
                    .then(response => {
                        model.AccountInformations = response.data;
                    });
            },
            GetLot: function () {
                axios.get('../../api/Transaction/GetCartList?pc=' + pc)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.CartListCheckOut = response.data.Lots;
                            console.log(response.data.Lots);
                            if (this.CartListCheckOut.length <= 0) {
                                window.location.replace("/LotBooking");
                            }
                        }
                    });

                //axios.get(this.APIURL + 'api/Reference/GetLot?id=' + lotIdKey + '&projectCode=' + pc)
                //    .then(response => {
                //        if (app.notNullOrUndefined(response.data)) {
                //            if (app.notNullOrUndefined(response.data)) {
                //                var totalPrice = response.data.TotalPrice - response.data.InventoryDiscount;

                //                this.LotInfo = response.data;
                //                this.LotInfo.LotPrice = totalPrice;
                //                this.LotInfo.LotPriceFormatted = app.formatNumber(totalPrice, 0);
                //                this.LotInfo.OriginalLotPrice = app.formatNumber(totalPrice, 0);
                //            }

                //        }
                //    });

            },
            GetLotFunction: function (LotComposedId) {
                var url = this.APIURL + 'api/Reference/GetLot?id=' + LotComposedId + '&projectCode=' + pc;
                var item;
                axios.get(url)
                    .then(response => {

                        if (app.notNullOrUndefined(response.data)) {
                            item = response.data;
                            //console.log(item);
                            return item;
                           
                        }
                    });
            },
            GetCustomerInfo: function () {
                axios.get('../../api/Transaction/GetCustomerCompleteInfo?userId=' + uid + '&projectCode=' + pc)
                    .then(response => {
                        //console.log(response.data)
                        var data = response.data;
                        var agentCode = this.CustomerInfo.AgentCode;
                        var paymentTerm = this.CustomerInfo.PaymentTermIdKey;

                        if (app.notNullOrUndefined(data)) {
                            this.CustomerInfo = data;
                            var info = this.CustomerInfo;
                            info.DateOfBirth = moment(data.Birthdate).format('L');
                            info.MobileNo = data.MobileNumber;
                            info.AgentCode = agentCode;
                            info.PaymentTermIdKey = paymentTerm;
                        }
                    });
            },
            //GetPaymentTerms: function () {
            //    axios.get(this.APIURL + 'api/Reference/GetProjectPaymentPlansForOnline?projectCode=' + pc)
            //        .then(response => {
            //            if (app.notNullOrUndefined(response.data)) {
            //                if (app.notNullOrUndefined(response.data) && response.data.length > 0) {
            //                    var mapItem = $.map(response.data, function (item) {
            //                        return result = {
            //                            Text: item.Description,
            //                            Value: (item.PaymentPlan.Id + '_' + item.PaymentPlan.Key)
            //                        };
            //                    });

            //                    mapItem.unshift({ Text: 'Choose', Value: undefined });

            //                    this.PaymentTerms = mapItem;
            //                };
            //            }
            //        });
            //},
            GetPaymentTerms: function () {

                axios.get('../../api/Administration/GetPaymentPlansForOnline?pc=' + pc)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            if (app.notNullOrUndefined(response.data.PaymentPlans) && response.data.PaymentPlans.length > 0) {
                                var data = response.data;
                                this.PaymentTerms = data.PaymentPlans;
                                this.FilteredPaymentPlans = data.FilteredPaymentPlans;
                                //console.log(data.FilteredPaymentPlans);
                                console.log(data.PaymentPlans);
                            };
                        }
                    });
            },
            GenerateBillingDetails: function () {
                var paymentPlan = this.CustomerInfo.PaymentTermIdKey;
                var model = this;
                model.BillingDetails = [];
                model.PaymentTermDetails = [];

                this.ValidatePaymentTermCanUse(paymentPlan);

                if (app.notNullOrUndefined(paymentPlan)) {
                    axios.get(this.APIURL + 'api/Reference/GetPaymentPlanDetailsByPaymentPlanId?paymentPlan=' + paymentPlan)
                        .then(response => {
                            var terms = [];
                            var paymentTerms = Enumerable.From(response.data).OrderBy(function (x) {
                                return x.DisplayOrder;
                            }).ToArray();

                            $.each(paymentTerms, function (i, v) {
                                terms.push({
                                    Id: app.generateUUID(),
                                    CompositeKey: moment().format('YYYYMMDD'),
                                    PaymentPlanDetailId: v.Id,
                                    PaymentPlanDetailKey: v.Key,
                                    Interval: v.Interval,
                                    Amount: 0,
                                    StartDate: '',
                                    PercentValue: v.PercentValue,
                                    NumberOfInstallment: v.NumberOfInstallment,
                                    InterestRate: v.InterestRate,
                                    PaymentPlanBaseId: v.PaymentPlanBase.Id,
                                    PaymentPlanBaseKey: v.PaymentPlanBase.Key,
                                    TransactionTypeId: v.TransactionType.Id,
                                    TransactionTypeKey: v.TransactionType.Key,
                                    TransactionTypeCode: v.TransactionTypeCode,
                                    PaymentPlanBaseName: v.PaymentPlanBaseName,
                                    DisplayOrder: v.DisplayOrder,
                                    Discount: 0,
                                    DiscountPercent: v.DiscountPercent
                                });

                                model.PaymentTermDetails = terms;
                            });

                            model.GenerateBilling(terms);
                        });
                }

            },
            ValidatePaymentTermCanUse: function (val) {
                this.ErrorModel.PaymentTermsErrorMessage = '';

                var hasAnAgent = this.HasAgent;
                var filteredPaymentPlans = this.FilteredPaymentPlans;
                var selectedPaymentPlan = this.PaymentTerms.filter(function (x) {
                    return x.Value == val;
                });


                if (!hasAnAgent && app.notNullOrUndefined(selectedPaymentPlan) && selectedPaymentPlan.length > 0) {
                    var paymentPlan = selectedPaymentPlan[0].Code.toUpperCase();
                    //var isCanUsePaymentPlan = jQuery.inArray('SPOTCASH', filteredPaymentPlans) !== -1;
                    var isCanUsePaymentPlan = false;

                    $.each(filteredPaymentPlans, function (i, v) {
                        //isCanUsePaymentPlan = paymentPlan.indexOf(v) > -1;
                        isCanUsePaymentPlan = (paymentPlan.toLowerCase() == v.toLowerCase());
                        if (isCanUsePaymentPlan) {
                            return false;
                        }
                    });

                    if (!isCanUsePaymentPlan) {
                        var contactLink = "<a href='/Public/ContactUs'>here</a>";
                        this.ErrorModel.PaymentTermsErrorMessage = "An Agent is required to use this payment term.";
                    }
                    else if (this.HasAgent == true && this.ErrorModel.IsAgentValid == false) {
                        this.ErrorModel.PaymentTermsErrorMessage = 'You must have a validated agent to use this Payment Term.';
                    }
                    else {
                        this.ErrorModel.PaymentTermsErrorMessage = '';
                    }
                } else {
                    this.ErrorModel.PaymentTermsErrorMessage = '';
                }

            },
            GenerateBilling: function (terms) {
                var model = this;
                var lotPrice = parseFloat(this.LotInfo.LotPrice);
                var balance = parseFloat(this.LotInfo.LotPrice);
                var discountedPrice = lotPrice;
                var billingDetails = [];
                var total = 0;
                var discount = 0;
                var discountTotal = 0;

                model.IsAdvancePayment = false;
                $('#advancePayment').val('');



                $.each(terms, function (i, v) {
                    var date = new Date();
                    if (i > 0 && billingDetails.length > 0) {
                        var lastDate = moment(Enumerable.From(billingDetails).LastOrDefault().DueDate, ['MM/DD/YYYY'])
                        date = lastDate.add(1, 'months');
                    }
                    v.StartDate = moment(date);
                    var interestRate = (v.InterestRate / 100) / 12;
                    var nper = v.NumberOfInstallment;
                    var amount = lotPrice * (v.PercentValue / 100);
                    discount = amount * (v.DiscountPercent / 100);
                    amount = amount - discount;
                    balance = balance - discount;
                    discountedPrice = discountedPrice - discount;

                    var pmt = interestRate == 0 ? (amount / nper) : app.ComputePMT(interestRate, nper, amount);
                    v.Amount = amount;
                    v.Discount = discount;

                    discountTotal += discount;

                    for (var i = 0; i < nper; i++) {
                        var interest = amount * interestRate;
                        var principal = pmt - interest;
                        amount = amount - principal;
                        balance = balance - principal;

                        var assumedBalance = Math.abs(balance);
                        var detail = {
                            Number: i + 1,
                            TransactionTypeCode: v.TransactionTypeCode,
                            Ammortization: parseFloat(pmt.toFixed(2)),
                            AmortizationString: app.formatNumber(pmt, 2),
                            Balance: parseFloat(assumedBalance.toFixed(2)),
                            BalanceString: app.formatNumber(assumedBalance, 2),
                            Interest: parseFloat(interest.toFixed(2)),
                            InterestString: app.formatNumber(interest, 2),
                            Principal: parseFloat(principal.toFixed(2)),
                            PrincipalString: app.formatNumber(principal, 2),
                            PaymentTermDetailId: v.Id,
                            PaymentTermDetailKey: v.CompositeKey,
                            Discount: parseFloat(discount.toFixed(2))
                        }

                        detail.TransDescription = detail.TransactionTypeCode + ' ' + detail.Number.toString() + ' of ' + nper;

                        var dueDate = new Date();
                        if (i == 0) {
                            dueDate = date;
                        } else {
                            var interval = v.Interval == 1 || v.Interval == 0 ? 0 : v.Interval - 1;
                            var dueDateAdd = moment(date, ['MM/DD/YYYY']);
                            dueDate = dueDateAdd.add(i + interval, 'months').format('MM/DD/YYYY');
                        }

                        if (parseFloat(detail.Ammortization) > (parseFloat(detail.Interest) + parseFloat(detail.Principal))) {
                            var toAdd = parseFloat(detail.Ammortization) - (parseFloat(detail.Interest) + parseFloat(detail.Principal));
                            detail.Principal = detail.Principal + toAdd;
                            detail.Principal = parseFloat(detail.Principal.toFixed(2));
                            detail.PrincipalString = app.formatNumber(detail.Principal, 2)
                        }
                        else if (parseFloat(detail.Ammortization) < (parseFloat(detail.Interest) + parseFloat(detail.Principal))) {
                            var toDeduct = (parseFloat(detail.Interest) + parseFloat(detail.Principal)) - parseFloat(detail.Ammortization);
                            detail.Principal = detail.Principal - toDeduct;
                            detail.Principal = parseFloat(detail.Principal.toFixed(2));
                            detail.PrincipalString = app.formatNumber(detail.Principal, 2)
                        }

                        total += parseFloat(detail.Principal);

                        if (parseFloat(detail.BalanceString) == 0) {
                            if (total < discountedPrice) {
                                var toAdd = discountedPrice - total;

                                detail.Principal = detail.Principal + toAdd;
                                detail.Principal = parseFloat(detail.Principal.toFixed(2));
                                detail.Ammortization = detail.Ammortization + toAdd;
                                detail.PrincipalString = app.formatNumber(detail.Principal, 2);
                                detail.AmortizationString = app.formatNumber(detail.Ammortization, 2);

                            } else if (total > discountedPrice && ((total - discountedPrice) <= 1)) {
                                var toDeduct = total - discountedPrice;

                                detail.Principal = detail.Principal - toDeduct;
                                detail.Principal = parseFloat(detail.Principal.toFixed(2));
                                detail.Ammortization = detail.Ammortization - toDeduct;
                                detail.Ammortization = parseFloat(detail.Ammortization.toFixed(2));
                                detail.PrincipalString = app.formatNumber(detail.Principal, 2);
                                detail.AmortizationString = app.formatNumber(detail.Ammortization, 2);
                            };
                        }

                        //Compute Amount Due
                        detail.Ammortization = parseFloat(detail.Principal) + parseFloat(detail.Interest) + parseFloat(detail.MCF);
                        detail.AmortizationString = app.formatNumber(detail.Ammortization, 2);

                        //RoundOff Interest and Amortization
                        detail.Interest = detail.Interest;
                        detail.Ammortization = detail.Ammortization;

                        detail.DueDate = moment(dueDate).format('L');
                        billingDetails.push(detail);
                    }
                })

                model.BillingDetails = billingDetails;
                this.LotInfo.DiscountDecimal = discountTotal;
                this.LotInfo.DiscountFormatted = numeral(discountTotal).format('0,0.00');
                this.LotInfo.Discount = app.formatNumber(discountTotal, 2);
                this.LotInfo.OriginalLotPrice = app.formatNumber(parseFloat(model.LotInfo.LotPrice), 0);
                this.LotInfo.LotPrice = parseFloat(model.LotInfo.LotPrice);
                this.LotInfo.LotPriceFormatted = app.formatNumber((parseFloat(model.LotInfo.LotPrice) - parseFloat(discountTotal)), 2);

            },
            GenerateBillingCart: function (terms, LotPriceParam, totalReservedMCF) {

                var model = this;
                var lotPrice = parseFloat(LotPriceParam);
                var balance = parseFloat(LotPriceParam);
                var discountedPrice = lotPrice;
                var billingDetails = [];
                var total = 0;
                var billingMCF = 0;
                var discount = 0;
                var discountTotal = 0;
                var totalMCF = totalReservedMCF;
                //view cart
                //model.IsAdvancePayment = false;
                //$('#advancePayment').val('');
                var hasMCF = false;

                $.each(terms, function (i, v) {
                    if (!hasMCF && v.MCFInstallment) {
                        hasMCF = true;
                        console.log(hasMCF);
                    }
                    var isComputeMCF = false;
                    var date = new Date();
                    v.StartDate = moment(date);

                    if (i > 0 && billingDetails.length > 0) {
                        var lastDate = moment(Enumerable.From(billingDetails).LastOrDefault().DueDate, ['MM/DD/YYYY'])
                        date = lastDate.add(1, 'months');
                    }
                    var interestRate = (v.InterestRate / 100) / 12;
                    var nper = v.NumberOfInstallment;
                    var amount = lotPrice * (v.PercentValue / 100);
                    discount = amount * (v.DiscountPercent / 100);
                    amount = amount - discount;
                    balance = balance - discount;
                    discountedPrice = discountedPrice - discount;

                    var pmt = interestRate == 0 ? (amount / nper) : app.ComputePMT(interestRate, nper, amount);
                    var mcfStart = nper - v.MCFInstallment;
                    if (v.MCFInstallment > 0 && nper == v.MCFInstallment) {
                        isComputeMCF = true;
                    }
                    var mcf = 0;

                    v.Amount = amount;
                    v.Discount = discount;
                    discountTotal += discount;

                    for (var i = 0; i < nper; i++) {

                        var interest = amount * interestRate;
                        var principal = pmt - interest;
                        if ((mcfStart > 0 && i >= mcfStart) || isComputeMCF) {
                            mcf = totalMCF / v.MCFInstallment;
                            principal = principal - mcf;
                        }

                        amount = amount - (principal + mcf);
                        balance = mcf == 0 ? balance - principal : balance - (principal + mcf);

                        var assumedBalance = Math.abs(balance);
                        var detail = {
                            Number: i + 1,
                            TransactionTypeCode: v.TransactionTypeCode,
                            Ammortization: parseFloat(pmt.toFixed(2)),
                            AmortizationString: app.formatNumber(pmt, 2),
                            Balance: parseFloat(assumedBalance.toFixed(2)),
                            BalanceString: app.formatNumber(assumedBalance, 2),
                            Interest: parseFloat(interest.toFixed(2)),
                            InterestString: app.formatNumber(interest, 2),
                            Principal: parseFloat(principal.toFixed(2)),
                            PrincipalString: app.formatNumber(principal, 2),
                            PaymentTermDetailId: v.Id,
                            PaymentTermDetailKey: v.CompositeKey,
                            Discount: parseFloat(discount.toFixed(2)),
                            MCF: parseFloat(mcf.toFixed(2)),
                            MCFString: app.formatNumber(mcf, 2)
                        }

                        detail.TransDescription = detail.TransactionTypeCode + ' ' + detail.Number.toString() + ' of ' + nper;

                        //if (detail.Number == 1) {
                        //    console.log(pmt);
                        //}
                        var dueDate = new Date();
                        if (i == 0) {
                            dueDate = date;

                        } else {
                            var interval = v.Interval == 1 || v.Interval == 0 ? 0 : v.Interval - 1;
                            var dueDateAdd = moment(date, ['MM/DD/YYYY']);
                            dueDate = dueDateAdd.add(i + interval, 'months').format('MM/DD/YYYY');
                        }

                        if (parseFloat(detail.Ammortization) > (parseFloat(detail.Interest) + parseFloat(detail.Principal) + parseFloat(detail.Principal) + parseFloat(detail.MCF))) {
                            var toAdd = parseFloat(detail.Ammortization) - (parseFloat(detail.Interest) + parseFloat(detail.Principal) + parseFloat(detail.MCF));
                            detail.Principal = detail.Principal + toAdd;
                            detail.Principal = parseFloat(detail.Principal.toFixed(2));
                            detail.PrincipalString = app.formatNumber(detail.Principal, 2)

                        } else if (parseFloat(detail.Ammortization) < (parseFloat(detail.Interest) + parseFloat(detail.Principal) + parseFloat(detail.MCF))) {
                            var toDeduct = (parseFloat(detail.Interest) + parseFloat(detail.Principal)) + parseFloat(detail.MCF) - parseFloat(detail.Ammortization);
                            detail.Principal = detail.Principal - toDeduct;
                            detail.Principal = parseFloat(detail.Principal.toFixed(2));
                            detail.PrincipalString = app.formatNumber(detail.Principal, 2)
                        }

                        total += parseFloat(detail.Principal);
                        billingMCF += parseFloat(detail.MCF);

                        if (parseFloat(detail.BalanceString) == 0) {

                            var totalNTP = hasMCF ? total + totalMCF : total;

                            if (totalNTP < discountedPrice) {
                                var toAdd = discountedPrice - totalNTP;

                                detail.Principal = detail.Principal + toAdd;
                                detail.Principal = parseFloat(detail.Principal.toFixed(2));
                                detail.PrincipalString = app.formatNumber(detail.Principal, 2);

                            } else if (totalNTP > discountedPrice && ((totalNTP - discountedPrice) <= 1)) {
                                var toDeduct = totalNTP - discountedPrice;

                                detail.Principal = detail.Principal - toDeduct;
                                detail.Principal = parseFloat(detail.Principal.toFixed(2));
                                detail.PrincipalString = app.formatNumber(detail.Principal, 2);
                            };

                            if (billingMCF > 0 && totalMCF > billingMCF) {
                                detail.MCF = detail.MCF + (totalMCF - billingMCF);
                                detail.MCF = parseFloat(detail.MCF.toFixed(2));
                                detail.MCFString = app.formatNumber(detail.MCF, 2);
                            }
                            else if (billingMCF > 0 && billingMCF > totalMCF) {
                                detail.MCF = detail.MCF - (billingMCF - totalMCF);
                                detail.MCF = parseFloat(detail.MCF.toFixed(2));
                                detail.MCFString = app.formatNumber(detail.MCF, 2);
                            }
                        }

                        //Compute Amount Due
                        detail.Ammortization = parseFloat(detail.Principal) + parseFloat(detail.Interest) + parseFloat(detail.MCF);
                        detail.AmortizationString = app.formatNumber(detail.Ammortization, 2);

                        //RoundOff Interest and Amortization
                        detail.Interest = detail.Interest;
                        detail.Ammortization = detail.Ammortization;

                        detail.DueDate = moment(dueDate).format('L');
                        billingDetails.push(detail);
                    }
                })

                    model.BillingDetails = billingDetails;
          
                //this.LotInfo.DiscountDecimal = discountTotal;
                //this.LotInfo.DiscountFormatted = numeral(discountTotal).format('0,0.00');
                //this.LotInfo.Discount = app.formatNumber(discountTotal, 2);
                //this.LotInfo.OriginalLotPrice = app.formatNumber(parseFloat(model.LotInfo.LotPrice), 0);
                //this.LotInfo.LotPrice = parseFloat(model.LotInfo.LotPrice);
                //var LotPriceFormatted = app.formatNumber((parseFloat(lotPrice) - parseFloat(discountTotal)), 2);
                //console.log(discountTotal);
                //console.log(LotPriceFormatted);
            },
            ValidatePaymentTermCanUseCart: function (val) {
                var IsValidTermPerCart = false;

                var hasAnAgent = this.HasAgent;
                var filteredPaymentPlans = this.FilteredPaymentPlans;
                var selectedPaymentPlan = this.PaymentTerms.filter(function (x) {
                    return x.Value == val;
                });


                if (app.notNullOrUndefined(selectedPaymentPlan) && selectedPaymentPlan.length > 0) {
                    var paymentPlan = selectedPaymentPlan[0].Code.toUpperCase();
                    //var isCanUsePaymentPlan = jQuery.inArray('SPOTCASH', filteredPaymentPlans) !== -1;
                    var isCanUsePaymentPlan = false;

                    $.each(filteredPaymentPlans, function (i, v) {
                        //isCanUsePaymentPlan = paymentPlan.indexOf(v) > -1;
                        isCanUsePaymentPlan = (paymentPlan.toLowerCase() == v.toLowerCase());
                        if (isCanUsePaymentPlan) {
                            return false;
                        }
                    });

                    if (!isCanUsePaymentPlan) {
                        IsValidTermPerCart = false;
                    }
                    else if (this.HasAgent == true && this.ErrorModel.IsAgentValid == false) {
                        IsValidTermPerCart = false;
                    }
                    else {
                        IsValidTermPerCart = true;
                    }
                } else {
                    IsValidTermPerCart = true;
                }

                if (this.ErrorModel.IsAgentValid == true) {
                    IsValidTermPerCart = true;
                }

                return IsValidTermPerCart;
            },
            ContinueTransaction: function () {
                if (!app.stringNotNullorEmpty(this.CustomerInfo.FirstName)) {
                    this.GetCustomerInfo();
                };
                var step = 2;
                for (var i = 1; i <= 2; i++) {

                    if (i <= 1 || i == step) {

                        $('#header' + i).removeClass().addClass('nav-item nav-link pl-0 pr-0');
                        $('#label' + i).removeClass().addClass('btn btn-circle btn-outline-light no-hover font-weight-bold p-0 m-0 mb-1');
                    }

                    $('#step' + i).removeClass().addClass('tab-pane fade');
                }

                $('#header' + step).addClass('active');
                $('#step' + step).addClass('show active');

            },
            CheckTempTransaction: function () {

                axios.get('../../api/Transaction/CheckTempTransaction?lot=' + lotIdKey + '&projectCode=' + pc)
                    .then(response => {
                        this.IsValid = response.data.IsValid;
                        if (!response.data.IsValid) {
                            appNotifier.Show('error', 'Lot Booking Failed', response.data.Messages);

                        }
                    });
            },
            RemoveCart: function (id) {
                axios.get('../../api/Transaction/RemoveCart?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.GetLot();
                            LoadCartLayout();
                        }
                    });
                this.CheckIfLawnOrEstate();
            },
            ValidatePaymentTerms: function () {
                var InvalidTermsCount = 0;
                $('tr.cart-data').each(function () {
                    var IsValidAllPaymentTerms = $(this).closest("tr").find('td .hiddenvalidator').val();
                    if (IsValidAllPaymentTerms != 'true') {
                        InvalidTermsCount += 1;
                    }
                });
                if (InvalidTermsCount > 0) {
                    this.ErrorModel.IsPaymentTermsValid = false;
                    appNotifier.Show('error', 'Lot Booking Failed', 'Please check if you have a valid payment term on your lot.');
                }
                else {
                    this.ErrorModel.IsPaymentTermsValid = true;
                }

                this.VoucherClass = [];
                this.VoucherMessages = [];
            },
            ValidateAgent: function () {

                this.ErrorModel.AgentCodeMessage = '';
                this.ErrorModel.IsAgentValid = true;

                if (this.HasAgent == false && !app.stringNotNullorEmpty(this.CustomerInfo.AgentCode)) {
                    var agentCode = this.CustomerInfo.DefaultAgentCode;
                    this.HasDefaultAgent = true;
                }
                else if (this.HasAgent == true && app.stringNotNullorEmpty(this.CustomerInfo.AgentCode)) {
                    var agentCode = this.CustomerInfo.AgentCode;
                }
                if (app.notNullOrUndefined(agentCode) && app.stringNotNullorEmpty(agentCode)) {
                    var oneAgentCode = agentCode + '-SC';
                    var IsHasValidAgentCode = false;
                    axios.get(this.APIURL + 'api/Reference/GetAgentOneId?code=' + oneAgentCode + '&Site=' + this.ProjectCode)
                    .then(response => {
                        var data2 = response.data;
                        if (app.notNullOrUndefined(data2)) {
                            if (data2.IsValid) {
                                this.AgentIdKey = data2.OneAgentModel.ComposedId;
                                this.AgentFullName = data2.OneAgentModel.FirstName + " " + data2.OneAgentModel.MiddleName + " " + data2.OneAgentModel.Surname;
                                if (pc == "GNE") {
                                    this.ErrorModel.AgentCodeMessage = 'Agent is valid. (' + this.AgentFullName + ')';
                                }
                                else {
                                    this.ErrorModel.AgentCodeMessage = 'Agent is valid.';
                                }
                                this.ErrorModel.IsAgentValid = true;
                                $('tr.cart-data').each(function () {
                                    $(this).closest("tr").find('td .cart-agent-validation').html('');
                                    $(this).closest("tr").find('td .hiddenvalidator').val('true');
                                });
                            }
                            else {
                                if (agentCode.charAt(0) == 9 && agentCode.length == 7) {
                                    axios.get(this.APIURL + 'api/Reference/GetAgentByCodeProjectCode?code=' + agentCode + '&projectCode=' + pc)
                                        .then(response => {
                                            var data = response.data;
                                            console.log(data)
                                            console.log(agentCode)
                                            //Agent is validated
                                            if (app.notNullOrUndefined(data)) {
                                                this.AgentIdKey = data.ComposedId;
                                                this.AgentFullName = data.FullName;
                                                if (pc == "GNE") {
                                                    this.ErrorModel.AgentCodeMessage = 'Agent is valid. (' + this.AgentFullName + ')';
                                                }
                                                else {
                                                    this.ErrorModel.AgentCodeMessage = 'Agent is valid.';
                                                }

                                                this.ErrorModel.IsAgentValid = true;

                                                $('tr.cart-data').each(function () {
                                                    $(this).closest("tr").find('td .cart-agent-validation').html('');
                                                    $(this).closest("tr").find('td .hiddenvalidator').val('true');
                                                });
                                            }
                                            else {
                                                this.ErrorModel.AgentCodeMessage = 'Agent was not found in our list of agents.';
                                                this.ErrorModel.IsAgentValid = false;
                                            }
                                        });
                                }
                                else {
                                    this.ErrorModel.AgentCodeMessage = 'Agent was not found in our list of agents.';
                                    this.ErrorModel.IsAgentValid = false;
                                }
                            }
                            //else if (!data2.IsValid) {
                            //    oneAgentCode = agentCode + '-UM';
                            //    axios.get(this.APIURL + 'api/Reference/GetAgentOneId?code=' + oneAgentCode)
                            //        .then(response => {
                            //            var data3 = response.data;
                            //            if (data3.IsValid) {
                            //                this.AgentIdKey = data3.OneAgentModel.ComposedId;
                            //                this.ErrorModel.AgentCodeMessage = 'Agent is valid.';
                            //                this.ErrorModel.IsAgentValid = true;
                            //                $('tr.cart-data').each(function () {
                            //                    $(this).closest("tr").find('td .cart-agent-validation').html('');
                            //                    $(this).closest("tr").find('td .hiddenvalidator').val('true');
                            //                });
                            //            }
                            //            else if (!data3.IsValid) {
                            //                oneAgentCode = agentCode + '-AM';
                            //                axios.get(this.APIURL + 'api/Reference/GetAgentOneId?code=' + oneAgentCode)
                            //                    .then(response => {
                            //                        var data3 = response.data;
                            //                        if (data3.IsValid) {
                            //                            this.AgentIdKey = data3.OneAgentModel.ComposedId;
                            //                            this.ErrorModel.AgentCodeMessage = 'Agent is valid.';
                            //                            this.ErrorModel.IsAgentValid = true;
                            //                            $('tr.cart-data').each(function () {
                            //                                $(this).closest("tr").find('td .cart-agent-validation').html('');
                            //                                $(this).closest("tr").find('td .hiddenvalidator').val('true');
                            //                            });
                            //                        }
                            //                        else {
                            //                            axios.get(this.APIURL + 'api/Reference/GetAgentByCodeProjectCode?code=' + agentCode + '&projectCode=' + pc)
                            //                                .then(response => {
                            //                                    var data = response.data;
                            //                                    //Agent is validated
                            //                                    if (app.notNullOrUndefined(data)) {
                            //                                        this.AgentIdKey = data.ComposedId;
                            //                                        this.ErrorModel.AgentCodeMessage = 'Agent is valid.';
                            //                                        this.ErrorModel.IsAgentValid = true;

                            //                                        $('tr.cart-data').each(function () {
                            //                                            $(this).closest("tr").find('td .cart-agent-validation').html('');
                            //                                            $(this).closest("tr").find('td .hiddenvalidator').val('true');
                            //                                        });
                            //                                    }
                            //                                    else {
                            //                                        this.ErrorModel.AgentCodeMessage = 'Agent was not found in our list of agents.';
                            //                                        this.ErrorModel.IsAgentValid = false;
                            //                                    }
                            //                                });
                            //                        }
                            //                    });
                            //            }
                            //        });
                            //}
                        }
                        else {
                            this.ErrorModel.AgentCodeMessage = 'Agent was not found in our list of agents.';
                            this.ErrorModel.IsAgentValid = false;
                        }                
                    });       
                }
                else {
                    this.ErrorModel.AgentCodeMessage = 'Please enter your agent above.';
                    this.ErrorModel.IsAgentValid = false;
                }
            },
            CheckIfLawnOrEstate: function () {
                this.CartListCheckOut.forEach((v, i) => {
                    var lotType = v.LotDescription.slice(-3);
                    if (lotType == '') {
                        this.LotInfoIsLawnLot = false;
                        this.LotInfo.IsEstateLot = false;
                    }
                    else if (lotType == 'EST') {
                        this.LotInfo.IsEstateLot = true;
                    }
                    else {
                        this.LotInfo.IsLawnLot = true;
                    }
                });
            },
            AgreeTerms: function () {
                this.HasAgreedToThePolicy = true;
            },
            DisagreeTerms: function () {
                this.HasAgreedToThePolicy = false;
            },
            CheckStep: function (step) {
                if (this.HasAgreedToThePolicy) {
                    this.ValidateAgent();
                    this.ValidatePaymentTerms();
                    this.ValidateCustomerId();
                    setTimeout(() => {
                        this.FinalStep(step);
                    }, 500);
                }
                else {
                    this.ErrorModel.IAcceptAndAgreeMessage = 'You must accept and agree to our policy first before proceeding.';
                    //this.ErrorModel.IsAgentValid = false;
                }
            },
            FinalStep: function (step) {
                var cartData = getCartData();
                if (this.ErrorModel.IsAgentValid && this.ErrorModel.IsPaymentTermsValid && this.HasCustomerId) {

                    //wait

                    //var lotPrice = parseFloat(LotPriceParam);
                    //var balance = parseFloat(LotPriceParam);
                    //var discountedPrice = lotPrice;
                    //var billingDetails = [];
                    //var total = 0;
                    //var discount = 0;
                    //var discountTotal = 0;

                    //view cartdata
                    $.each(cartData, function (ind, row) {
                        var discount = 0;
                        var discountTotal = 0;
                        var discountedPrice = row.LotPrice;
                        var lotPrice = row.LotPrice;
                        var totalMCF = row.MCFReservered;
                        var InitPayment = 0;
                        var billingMCF = 0;
                        var billingDetails = [];
                        var balance = row.LotPrice;
                        var total = 0;
                        if (app.notNullOrUndefined(row.PaymentPlan)) {
                            axios.get(model.APIURL + 'api/Reference/GetPaymentPlanDetailsByPaymentPlanId?paymentPlan=' + row.PaymentPlan)
                                .then(response => {
                                    var terms = [];
                                    var terms2 = [];
                                    var paymentTerms = Enumerable.From(response.data).OrderBy(function (x) {
                                        return x.DisplayOrder;
                                    }).ToArray();

                                    //console.log(paymentTerms);

                                    $.each(paymentTerms, function (i, v) {
                                        terms.push({
                                            Id: app.generateUUID(),
                                            CompositeKey: moment().format('YYYYMMDD'),
                                            PaymentPlanDetailId: v.Id,
                                            PaymentPlanDetailKey: v.Key,
                                            Interval: v.Interval,
                                            Amount: 0,
                                            StartDate: '',
                                            PercentValue: v.PercentValue,
                                            NumberOfInstallment: v.NumberOfInstallment,
                                            InterestRate: v.InterestRate,
                                            PaymentPlanBaseId: v.PaymentPlanBase.Id,
                                            PaymentPlanBaseKey: v.PaymentPlanBase.Key,
                                            TransactionTypeId: v.TransactionType.Id,
                                            TransactionTypeKey: v.TransactionType.Key,
                                            TransactionTypeCode: v.TransactionTypeCode,
                                            PaymentPlanBaseName: v.PaymentPlanBaseName,
                                            DisplayOrder: v.DisplayOrder,
                                            Discount: 0,
                                            DiscountPercent: v.DiscountPercent,
                                            MCFInstallment: v.MCFInstallment
                                        });
                                    });

                                    //model.IsAdvancePayment = false;
                                    //$('#advancePayment').val('');
                                    var hasMCF = false;
                                    $.each(terms, function (i, v) {
                                        if (!hasMCF && v.MCFInstallment) {
                                            hasMCF = true;
                                        }
                                        var isComputeMCF = false;
                                        var date = new Date();
                                        v.StartDate = moment(date);

                                        if (i > 0 && billingDetails.length > 0) {
                                            var lastDate = moment(Enumerable.From(billingDetails).LastOrDefault().DueDate, ['MM/DD/YYYY'])
                                            date = lastDate.add(1, 'months');
                                        }
                                        var interestRate = (v.InterestRate / 100) / 12;
                                        var nper = v.NumberOfInstallment;
                                        var amount = lotPrice * (v.PercentValue / 100);
                                        discount = amount * (v.DiscountPercent / 100);
                                        amount = amount - discount;
                                        balance = balance - discount;
                                        discountedPrice = discountedPrice - discount;

                                        var pmt = interestRate == 0 ? (amount / nper) : app.ComputePMT(interestRate, nper, amount);
                                        let roundedpmt = Math.round(pmt * 100) / 100;
                                        var mcfStart = nper - v.MCFInstallment;
                                        if (v.MCFInstallment > 0 && nper == v.MCFInstallment) {
                                            isComputeMCF = true;
                                        }
                                        var mcf = 0;

                                        v.Amount = amount;
                                        v.Discount = discount;
                                        discountTotal += discount;

                                        for (var i = 0; i < nper; i++) {

                                            var interest = amount * interestRate;
                                            var principal = pmt - interest;
                                            if ((mcfStart > 0 && i >= mcfStart) || isComputeMCF) {
                                                mcf = totalMCF / v.MCFInstallment;
                                                principal = principal - mcf;
                                            }

                                            amount = amount - (principal + mcf);
                                            balance = mcf == 0 ? balance - principal : balance - (principal + mcf);

                                            var assumedBalance = Math.abs(balance);
                                            var detail = {
                                                Number: i + 1,
                                                TransactionTypeCode: v.TransactionTypeCode,
                                                Ammortization: parseFloat(roundedpmt.toFixed(2)),
                                                AmortizationString: app.formatNumber(pmt, 2),
                                                Balance: parseFloat(assumedBalance.toFixed(2)),
                                                BalanceString: app.formatNumber(assumedBalance, 2),
                                                Interest: parseFloat(interest.toFixed(2)),
                                                InterestString: app.formatNumber(interest, 2),
                                                Principal: parseFloat(principal.toFixed(2)),
                                                PrincipalString: app.formatNumber(principal, 2),
                                                PaymentTermDetailId: v.Id,
                                                PaymentTermDetailKey: v.CompositeKey,
                                                Discount: parseFloat(discount.toFixed(2)),
                                                MCF: parseFloat(mcf.toFixed(2)),
                                                MCFString: app.formatNumber(mcf, 2)
                                            }

                                            detail.TransDescription = detail.TransactionTypeCode + ' ' + detail.Number.toString() + ' of ' + nper;

                                            //if (detail.Number == 1) {
                                            //    console.log(pmt);
                                            //}
                                            var dueDate = new Date();
                                            if (i == 0) {
                                                dueDate = date;

                                            } else {
                                                var interval = v.Interval == 1 || v.Interval == 0 ? 0 : v.Interval - 1;
                                                var dueDateAdd = moment(date, ['MM/DD/YYYY']);
                                                dueDate = dueDateAdd.add(i + interval, 'months').format('MM/DD/YYYY');
                                            }

                                            if (parseFloat(detail.Ammortization) > (parseFloat(detail.Interest) + parseFloat(detail.Principal) + parseFloat(detail.Principal) + parseFloat(detail.MCF))) {
                                                var toAdd = parseFloat(detail.Ammortization) - (parseFloat(detail.Interest) + parseFloat(detail.Principal) + parseFloat(detail.MCF));
                                                detail.Principal = detail.Principal + toAdd;
                                                detail.Principal = parseFloat(detail.Principal.toFixed(2));
                                                detail.PrincipalString = app.formatNumber(detail.Principal, 2)

                                            } else if (parseFloat(detail.Ammortization) < (parseFloat(detail.Interest) + parseFloat(detail.Principal) + parseFloat(detail.MCF))) {
                                                var toDeduct = (parseFloat(detail.Interest) + parseFloat(detail.Principal)) + parseFloat(detail.MCF) - parseFloat(detail.Ammortization);
                                                detail.Principal = detail.Principal - toDeduct;
                                                detail.Principal = parseFloat(detail.Principal.toFixed(2));
                                                detail.PrincipalString = app.formatNumber(detail.Principal, 2)
                                            }

                                            total += parseFloat(detail.Principal);
                                            billingMCF += parseFloat(detail.MCF);

                                            if (parseFloat(detail.BalanceString) == 0) {

                                                var totalNTP = hasMCF ? total + totalMCF : total;

                                                if (totalNTP < discountedPrice) {
                                                    var toAdd = discountedPrice - totalNTP;
                                                    detail.Principal = detail.Principal + toAdd;
                                                    detail.Principal = parseFloat(detail.Principal.toFixed(2));
                                                    detail.PrincipalString = app.formatNumber(detail.Principal, 2);

                                                } else if (totalNTP > discountedPrice && ((totalNTP - discountedPrice) <= 1)) {
                                                    var toDeduct = totalNTP - discountedPrice;

                                                    detail.Principal = detail.Principal - toDeduct;
                                                    detail.Principal = parseFloat(detail.Principal.toFixed(2));
                                                    detail.PrincipalString = app.formatNumber(detail.Principal, 2);
                                                };

                                                if (billingMCF > 0 && totalMCF > billingMCF) {
                                                    detail.MCF = detail.MCF + (totalMCF - billingMCF);
                                                    detail.MCF = parseFloat(detail.MCF.toFixed(2));
                                                    detail.MCFString = app.formatNumber(detail.MCF, 2);
                                                }
                                                else if (billingMCF > 0 && billingMCF > totalMCF) {
                                                    detail.MCF = detail.MCF - (billingMCF - totalMCF);
                                                    detail.MCF = parseFloat(detail.MCF.toFixed(2));
                                                    detail.MCFString = app.formatNumber(detail.MCF, 2);
                                                }
                                                detail.Ammortization = parseFloat(detail.Principal) + parseFloat(detail.Interest) + parseFloat(detail.MCF);
                                                detail.AmortizationString = app.formatNumber(detail.Ammortization, 2);
                                            }

                                            //Compute Amount Due
                                            detail.Ammortization = parseFloat(detail.Principal) + parseFloat(detail.Interest) + parseFloat(detail.MCF);
                                            detail.AmortizationString = app.formatNumber(detail.Ammortization, 2);

                                            //RoundOff Interest and Amortization
                                            detail.Interest = detail.Interest;
                                            detail.Ammortization = detail.Ammortization;

                                            detail.DueDate = moment(dueDate).format('L');
                                            detail.Principal = parseFloat(detail.Principal);
                                            billingDetails.push(detail);
                                            
                                        }
                                    })



                                    var result = 0;
                                    var discount2 = 0;
                                    if (billingDetails.length > 0) {
                                        var billing = Enumerable.From(billingDetails).OrderBy(function (x) {
                                            return moment(x.DueDate);
                                        }).ToArray();

                                        console.log(billing);
                                        if (billing.length > 0 && (billing[0].TransactionTypeCode == "CSH" || billing[0].TransactionTypeCode == "FDP")) {
                                            discount2 = billing[0].Discount;
                                            result = billing[0].Ammortization;
                                        }
                                        else {
                                            result = billing[0].Ammortization;
                                        }
                                    }

                                    var lessDiscount = parseFloat(result);

                                    cartData[ind].Discount = discountTotal;
                                    cartData[ind].InitialPayment = lessDiscount.toFixed(2);
                                    cartData[ind].BillingDetails = billingDetails;
                                    cartData[ind].PaymentTermDetails = terms;
                                    //console.log(JSON.stringify(billingDetails));
                                    //console.log(InitPayment);
                                });
                            // console.log(InitPayment);
                        }
                        //console.log(row.LotDescription);
                    });


                    model.CartData = cartData;


                    //console.log(JSON.stringify(cartData, 1, 1));





                    var currentStep = step;
                    step = step + 1;

                    if (step == 2) {

                        //if (!app.stringNotNullorEmpty(this.CustomerInfo.FirstName)) {
                        //    this.GetCustomerInfo();
                        //};


                        for (var i = 1; i <= totalSteps; i++) {

                            if (i <= currentStep || i == step) {

                                $('#header' + i).removeClass().addClass('nav-item nav-link pl-0 pr-0');
                                $('#label' + i).removeClass().addClass('btn btn-circle btn-outline-light no-hover font-weight-bold p-0 m-0 mb-1');
                            }
                            //else {
                            //    $('#header' + i).removeClass().addClass('nav-item nav-inactive pl-0 pr-0');
                            //    $('#label' + 1).removeClass().addClass('btn btn-circle btn-outline-dark no-hover font-weight-bold p-0 m-0 mb-1');
                            //}

                            $('#step' + i).removeClass().addClass('tab-pane fade');
                        }

                        $('#header' + step).addClass('active');
                        $('#step' + step).addClass('show active');
                    }

                    //this.run_signature();
                }
                else if (this.ErrorModel.IsAgentValid == false) {

                    appNotifier.Show('error', 'Lot Booking Failed', 'Please validate your agent before proceeding to checkout.');
                }
                else if (this.ErrorModel.IsPaymentTermsValid == false) {

                    appNotifier.Show('error', 'Lot Booking Failed', 'Please check if you have a valid payment term on your lot.');
                }
                else if (this.HasCustomerId == false) {

                    appNotifier.Show('error', 'Lot Booking Failed', 'Please check if you have uploaded a valid ID.');
                }
                else {
                    appNotifier.Show('error', 'Lot Booking Failed', 'Please contact our system administrators.');
                }
            },
            NextStep: function (step) {
                axios.get('../../api/Transaction/CheckTempTransaction?lot=' + lotIdKey + '&projectCode=' + pc)
                    .then(response => {
                        var errorModel = this.ErrorModel;
                        var currentStep = step;
                        step = step + 1;

                        var isValid = true;

                        if (currentStep == 1) {
                            isValid = this.ValidateStep(1);
                        }

                        if (currentStep == 3) {
                            isValid = this.ValidateStep(3);
                        }

                        if (!isValid || !response.data.IsValid) {

                            if (!response.data.IsValid) {
                                var message = response.data.Messages[0];
                                message = message + ' You will be redirected to lot booking.';
                                appNotifier.Show('error', 'Lot Booking Failed', message);

                                $('#loading-wrapper').fadeIn();

                                setTimeout(function () {
                                    window.location.href = "../LotBooking";
                                }, 8000);
                            }

                            return false;

                        } else {
                            if (step == 2) {
                                if (!app.stringNotNullorEmpty(this.CustomerInfo.FirstName)) {
                                    this.GetCustomerInfo();
                                };
                            }

                            for (var i = 1; i <= totalSteps; i++) {

                                if (i <= currentStep || i == step) {

                                    $('#header' + i).removeClass().addClass('nav-item nav-link pl-0 pr-0');
                                    $('#label' + i).removeClass().addClass('btn btn-circle btn-outline-light no-hover font-weight-bold p-0 m-0 mb-1');
                                }
                                //else {
                                //    $('#header' + i).removeClass().addClass('nav-item nav-inactive pl-0 pr-0');
                                //    $('#label' + 1).removeClass().addClass('btn btn-circle btn-outline-dark no-hover font-weight-bold p-0 m-0 mb-1');
                                //}

                                $('#step' + i).removeClass().addClass('tab-pane fade');
                            }

                            $('#header' + step).addClass('active');
                            $('#step' + step).addClass('show active');
                        }
                    });



            },
            PreviousStep: function (step) {
                var currentStep = step;

                step = step - 1;
                for (var i = 1; i <= totalSteps; i++) {
                    if (i <= step) {
                        $('#header' + i).removeClass().addClass('nav-item nav-link pl-0 pr-0');
                        $('#header' + i).children('label.btn').removeClass().addClass('btn btn-circle btn-outline-light no-hover font-weight-bold p-0 m-0 mb-1');
                    }
                    else {
                        $('#header' + i).removeClass().addClass('nav-item nav-inactive pl-0 pr-0');
                    }

                    $('#step' + i).removeClass().addClass('tab-pane fade');
                }

                $('#header' + step).addClass('active');
                $('#step' + step).addClass('show active');

            },

            CreateTempLotBookingPaypalMultiple: function () {

                var totalToPay = this.TotalPayment;
                var totalAdvance = this.TotalAdvancePayment;
                var totaldiscount = this.TotalDiscount;
                var paymentOptionPesopay = "Paypal";
                var agentIdKey = this.AgentIdKey;
                var AgentFullName = this.AgentFullName;


                var param = [];

                $.each(this.CartData, function (ind, row) {

                    var params = {
                        AdvancePayment: row.AdvancePayment,
                        Lot: row.LotIdKey,
                        LotDescription: row.LotDescription,
                        ProjectCode: pc,
                        EmailAddress: ea,
                        PaymentPlan: row.PaymentPlan,
                        PaymentTermDetails: row.PaymentTermDetails,
                        BillingDetails: row.BillingDetails,
                        AgentIdKey: agentIdKey,
                        AgentFullName: AgentFullName,
                        Remarks: "",
                        PaymentOption: paymentOptionPesopay,
                        VoucherDiscount: row.VoucherDiscount,
                    };
                    param.push(params);

                });

                //TotalPayment

                var paramheader = {
                    AdvancePayments: totalAdvance,
                    TotalAmountPaid: totalToPay.toFixed(2),
                    TotalDiscount: totaldiscount,
                    ProjectCode: pc,
                    PaymentOption: paymentOptionPesopay,
                    param: param,
                };

                axios.post('../../api/Transaction/CreateTempBookingMultiple', paramheader)
                    .then(response => {
                        if (!response.data.IsSuccessful) {
                            appNotifier.Show('error', 'Lot Booking Failed', response.data.Messages);
                            return false;
                        } else {

                            $('#loading-wrapper').fadeIn();

                            var item = response.data;
                            console.log(item);
                            $('#p_Amount').val(item.Amount);
                            $("#p_Ref").val(item.OrderRef);
                            $("#p_LotDescription").val(this.LotInfo.LotDescription);
                            $('#p_SuccessURL').val(item.SuccessURL);
                            $('#p_CancelURL').val(item.CancelURL);
                            $('#p_FailedURL').val(item.FailURL);
                            $('#p_PaymentFrom').val('BO');
                            //var paypalParam = {
                            //    OrderRef: p_ref,
                            //    Amount: p_amt                                 
                            //};

                            $('#paypalForm').submit();
                        }
                    });
            },
            CreateTempLotBookingMultiplePesoPay: function () {

                formData.delete('paymentTransactionParamHeader');

                var totalToPay = this.TotalPayment;
                var totalAdvance = this.TotalAdvancePayment;
                var totaldiscount = this.TotalDiscount;
                var paymentOptionPesopay = "Pesopay";
                var agentIdKey = this.AgentIdKey;
                var AgentFullName = this.AgentFullName;
                var address = this.CustomerInfo.Street + " " + this.CustomerInfo.Barangay + " " + this.CustomerInfo.TownCity + "," + this.CustomerInfo.Province;


                var param = [];

                $.each(this.CartData, function (ind, row) {

                    var params = {
                        AdvancePayment: row.AdvancePayment,
                        Lot: row.LotIdKey,
                        LotDescription: row.LotDescription,
                        ProjectCode: pc,
                        EmailAddress: ea,
                        PaymentPlan: row.PaymentPlan,
                        PaymentTermDetails: row.PaymentTermDetails,
                        BillingDetails: row.BillingDetails,
                        AgentIdKey: agentIdKey,
                        AgentFullName: AgentFullName,
                        Remarks: "",
                        PaymentOption: paymentOptionPesopay,
                        VoucherDiscount: row.VoucherDiscount,
                        Address: address,
                    };
                    param.push(params);

                });

                //TotalPayment

                var paramheader = {
                    AdvancePayments: totalAdvance,
                    TotalAmountPaid: totalToPay.toFixed(2),
                    TotalDiscount: totaldiscount,
                    ProjectCode: pc,
                    PaymentOption: paymentOptionPesopay,
                    param: param,
                }

                formData.append('paymentTransactionParamHeader', JSON.stringify(paramheader));

                axios.post('../../api/Transaction/CreateTempBookingMultiple', formData)
                    .then(response => {
                        if (!response.data.IsSuccessful) {
                            appNotifier.Show('error', 'Lot Booking Failed', response.data.Messages);
                            return false;
                        }
                        else {
                            //console.log("SAVED!");


                            //$('#loading-wrapper').fadeIn();

                            var item = response.data;
                            //console.log(item.Amount.toFixed(2));
                            //console.log(JSON.stringify(item,1,1));

                            $('#merchantId').val(item.MerchantId);
                            $('#amount').val(item.Amount.toFixed(2));
                            $('#orderRef').val(item.OrderRef);
                            $('#currCode').val(item.CurrCode);
                            $('#mpsMode').val(item.MPSMode);
                            $('#successUrl').val(item.SuccessURL);
                            $('#failUrl').val(item.FailURL);
                            $('#cancelUrl').val(item.CancelURL);
                            $('#payType').val(item.PayType);
                            $('#lang').val(item.Language);
                            $('#payMethod').val(item.PayMethod);
                            $('#secureHash').val(item.SecureHash);

                            this.$refs.form.submit();


                        }
                    });

            },
            CreateTempLotBooking: function () {
                var totalToPay = 0;
                var paymentOptionPesopay = "Pesopay";
                this.ErrorModel.AdvancePaymentErrorMessage = '';

                if (this.GrandTotal.indexOf(',') > -1) {
                    totalToPay = this.GrandTotal.replace(/,/g, "");
                    totalToPay = parseFloat(totalToPay);
                } else {
                    totalToPay = parseFloat(this.GrandTotal);
                }

                if (totalToPay > (this.LotInfo.LotPrice - this.LotInfo.DiscountDecimal)) {

                    this.ErrorModel.AdvancePaymentErrorMessage = 'Your payment will exceed to the total amount to pay.';
                } else {

                    var advancePayment = 0;
                    if (app.stringNotNullorEmpty($('#advancePayment').val()) && app.notNullOrUndefined($('#advancePayment').val())) {
                        var advancePaymentString = $('#advancePayment').val();
                        if (advancePaymentString.indexOf(',') > -1) {
                            advancePaymentString = advancePaymentString.replace(/,/g, "");
                        }

                        advancePayment = parseFloat(advancePaymentString);
                    };
                    var param = {
                        AdvancePayment: advancePayment,
                        Lot: lotIdKey,
                        ProjectCode: pc,
                        EmailAddress: un,
                        PaymentPlan: this.CustomerInfo.PaymentTermIdKey,
                        PaymentTermDetails: this.PaymentTermDetails,
                        BillingDetails: this.BillingDetails,
                        AgentIdKey: this.AgentIdKey,
                        AgentFullName: this.AgentFullName,
                        Remarks: this.Remarks,
                        PaymentOption: paymentOptionPesopay
                    };

                    axios.post('../../api/Transaction/CreateTempBooking', param)
                        .then(response => {
                            if (!response.data.IsSuccessful) {
                                appNotifier.Show('error', 'Lot Booking Failed', response.data.Messages);
                                return false;
                            } else {

                                $('#loading-wrapper').fadeIn();

                                var item = response.data;

                                $('#merchantId').val(item.MerchantId);
                                $('#amount').val(item.Amount);
                                $('#orderRef').val(item.OrderRef);
                                $('#currCode').val(item.CurrCode);
                                $('#mpsMode').val(item.MPSMode);
                                $('#successUrl').val(item.SuccessURL);
                                $('#failUrl').val(item.FailURL);
                                $('#cancelUrl').val(item.CancelURL);
                                $('#payType').val(item.PayType);
                                $('#lang').val(item.Language);
                                $('#payMethod').val(item.PayMethod);
                                $('#secureHash').val(item.SecureHash);

                                this.$refs.form.submit();
                            }
                        });
                }


            },
            //Dragonpay Payment Channels

            //OnlineBanking
            DragonpayBDO: function () {
                this.PaymentChannel = "BDO";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayBPI: function () {
                this.PaymentChannel = "BPIA";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayAUB: function () {
                this.PaymentChannel = "AUB";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayMetrobank: function () {
                this.PaymentChannel = "MBTC";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayLandbank: function () {
                this.PaymentChannel = "LBPA";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayMaybank : function () {
                this.PaymentChannel = "MAYB";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayPSBank : function () {
                this.PaymentChannel = "PSB";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayRCBC : function () {
                this.PaymentChannel = "RCBC";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayUnionbank : function () {
                this.PaymentChannel = "UBPB";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayUCPB : function () {
                this.PaymentChannel = "UCPB";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayChinabank : function () {
                this.PaymentChannel = "CBCB";
                this.CreateTempLotBookingMultipleDragonpay();
            },

            //OverTheCounter Bank
            DragonpayBDOOTC: function () {
                this.PaymentChannel = "BDOX";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayBPIOTC: function () {
                this.PaymentChannel = "BPXB";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayMetrobankOTC: function () {
                this.PaymentChannel = "MBXB";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayChinabankOTC: function () {
                this.PaymentChannel = "CBXB";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayEastWestbankOTC: function () {
                this.PaymentChannel = "EWXB";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayLandbankOTC: function () {
                this.PaymentChannel = "LBXB";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayPNBOTC: function () {
                this.PaymentChannel = "PNXB";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayRCBCOTC: function () {
                this.PaymentChannel = "RCXB";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayRobinsonsOTC: function () {
                this.PaymentChannel = "RSBB";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayUnionbankOTC: function () {
                this.PaymentChannel = "UBXB";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayUCPBOTC: function () {
                this.PaymentChannel = "UCXB";
                this.CreateTempLotBookingMultipleDragonpay();
            },

            //OverTheCounter Non-Bank
            Dragonpay711: function () {
                this.PaymentChannel = "711";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayBayadCenter: function () {
                this.PaymentChannel = "BAYD";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayCebuana: function () {
                this.PaymentChannel = "CEBL";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayECPay: function () {
                this.PaymentChannel = "ECPY";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayGcash: function () {
                this.PaymentChannel = "GCSH";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayLBC: function () {
                this.PaymentChannel = "LBC";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpaySM: function () {
                this.PaymentChannel = "SMR";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayRobinsons: function () {
                this.PaymentChannel = "RDS";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayMLhuillier: function () {
                this.PaymentChannel = "MLH";
                this.Dragonpay();
            },

            //E-Wallet
            DragonpayGcash: function () {
                this.PaymentChannel = "GCSH";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayGrabPay: function () {
                this.PaymentChannel = "GRPY";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayPaymaya: function () {
                this.PaymentChannel = "PYMY";
                this.CreateTempLotBookingMultipleDragonpay();
            },
            DragonpayShopeepay: function () {
                this.PaymentChannel = "SPAY";
                this.CreateTempLotBookingMultipleDragonpay();
            },

            CreateTempLotBookingMultipleDragonpay: function () {

                formData.delete('paymentTransactionParamHeader');

                var paymentChannel = this.PaymentChannel;
                var totalToPay = this.TotalPayment;
                var totalAdvance = this.TotalAdvancePayment;
                var totaldiscount = this.TotalDiscount;
                var paymentOptionDragonpay = "Dragonpay";
                var agentIdKey = this.AgentIdKey;
                var AgentFullName = this.AgentFullName;
                var address = this.CustomerInfo.Street + " " + this.CustomerInfo.Barangay + " " + this.CustomerInfo.TownCity + "," + this.CustomerInfo.Province;


                var param = [];

                $.each(this.CartData, function (ind, row) {

                    var params = {
                        AdvancePayment: row.AdvancePayment,
                        Lot: row.LotIdKey,
                        LotDescription: row.LotDescription,
                        ProjectCode: pc,
                        EmailAddress: ea?ea:'NA',
                        PaymentPlan: row.PaymentPlan,
                        PaymentTermDetails: row.PaymentTermDetails,
                        BillingDetails: row.BillingDetails,
                        AgentIdKey: agentIdKey,
                        AgentFullName: AgentFullName,
                        Remarks: "Dragonpay Payment",
                        PaymentOption: paymentOptionDragonpay,
                        VoucherDiscount: row.VoucherDiscount,
                        Address: address,
                    };
                    param.push(params);

                });

                //TotalPayment

                var paramheader = {
                    AdvancePayments: totalAdvance,
                    TotalAmountPaid: totalToPay,
                    TotalDiscount: totaldiscount,
                    ProjectCode: pc,
                    PaymentOption: paymentOptionDragonpay,
                    param: param,
                }

                formData.append('paymentTransactionParamHeader', JSON.stringify(paramheader));

                //console.log(JSON.stringify(paramheader, 1, 1));

                axios.post('../../api/Transaction/CreateTempBookingMultiple', formData)
                    .then(response => {
                        if (!response.data.IsSuccessful) {
                            appNotifier.Show('error', 'Lot Booking Failed', response.data.Messages);
                            return false;
                        }
                        else {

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
                            var ccy = 'PHP';
                            var description = this.LotInfo.LotDescription;
                            var email = this.CustomerInfo.EmailAddress;
                            var param1 = 'LB';
                            var param2 = paymentChannel;
                            var digest = sha1(merchantid + ':' + txnid + ':' + amount + ':' + ccy + ':' + description + ':' + email + ':' + password);

                            window.location.href = dragonpayURL + '?merchantid=' + merchantid + '&txnid=' + txnid + '&amount=' + amount + '&ccy=' + ccy + '&description=' + description + '&email=' + email + '&param1=' + param1 + '&param2=' + param2 + '&procid=' + paymentChannel + '&digest=' + digest;
                        }
                    });
            },
            CreateTempLotBookingDragonpay: function () {
                var totalToPay = 0;
                var paymentOptionDragonpay = "Dragonpay";
                this.ErrorModel.AdvancePaymentErrorMessage = '';

                if (this.GrandTotal.indexOf(',') > -1) {
                    totalToPay = this.GrandTotal.replace(/,/g, "");
                    totalToPay = parseFloat(totalToPay);
                } else {
                    totalToPay = parseFloat(this.GrandTotal);
                }

                if (totalToPay > (this.LotInfo.LotPrice - this.LotInfo.DiscountDecimal)) {

                    this.ErrorModel.AdvancePaymentErrorMessage = 'Your payment will exceed to the total amount to pay.';
                } else {

                    var advancePayment = 0;
                    if (app.stringNotNullorEmpty($('#advancePayment').val()) && app.notNullOrUndefined($('#advancePayment').val())) {
                        var advancePaymentString = $('#advancePayment').val();
                        if (advancePaymentString.indexOf(',') > -1) {
                            advancePaymentString = advancePaymentString.replace(/,/g, "");
                        }

                        advancePayment = parseFloat(advancePaymentString);
                    };
                    var address = this.CustomerInfo.Street + " " + this.CustomerInfo.Barangay + " " + this.CustomerInfo.TownCity + "," + this.CustomerInfo.Province;
                    var param = {
                        AdvancePayment: advancePayment,
                        Lot: lotIdKey,
                        ProjectCode: pc,
                        EmailAddress: this.CustomerInfo.EmailAddress,
                        PaymentPlan: this.CustomerInfo.PaymentTermIdKey,
                        PaymentTermDetails: this.PaymentTermDetails,
                        BillingDetails: this.BillingDetails,
                        AgentIdKey: this.AgentIdKey,
                        AgentFullName: this.AgentFullName,
                        Remarks: this.Remarks,
                        PaymentOption: paymentOptionDragonpay,
                        Address: address
                    };

                    axios.post('../../api/Transaction/CreateTempBooking', param)
                        .then(response => {
                            if (!response.data.IsSuccessful) {
                                appNotifier.Show('error', 'Lot Booking Failed', response.data.Messages);
                                return false;
                            } else {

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
                                var ccy = 'PHP';
                                var description = this.LotInfo.LotDescription;
                                var email = this.CustomerInfo.EmailAddress;
                                var param1 = 'LB';
                                var digest = sha1(merchantid + ':' + txnid + ':' + amount + ':' + ccy + ':' + description + ':' + email + ':' + password);

                                window.location.href = dragonpayURL + '?merchantid=' + merchantid + '&txnid=' + txnid + '&amount=' + amount + '&ccy=' + ccy + '&description=' + description + '&email=' + email + '&param1=' + param1 + '&digest=' + digest;
                            }
                        });
                }


            },

            CreateTempLotBookingMultipleOffice: function () {

                formData.delete('paymentTransactionParamHeader');

                var totalToPay = this.TotalPayment;
                var totalAdvance = this.TotalAdvancePayment;
                var totaldiscount = this.TotalDiscount;
                var paymentOptionOffice = "OFFICE";
                var agentIdKey = this.AgentIdKey;
                var AgentFullName = this.AgentFullName;
                var address = this.CustomerInfo.Street + " " + this.CustomerInfo.Barangay +  " " + this.CustomerInfo.TownCity + "," + this.CustomerInfo.Province;


                var param = [];

                $.each(this.CartData, function (ind, row) {
                    var params = {
                        AdvancePayment: row.AdvancePayment,
                        Lot: row.LotIdKey,
                        LotDescription: row.LotDescription,
                        ProjectCode: pc,
                        EmailAddress: ea,
                        PaymentPlan: row.PaymentPlan,
                        PaymentTermDetails: row.PaymentTermDetails,
                        BillingDetails: row.BillingDetails,
                        AgentIdKey: agentIdKey,
                        AgentFullName: AgentFullName,
                        Remarks: "Pay at the Office Payment",
                        PaymentOption: paymentOptionOffice,
                        VoucherDiscount: row.VoucherDiscount,
                        Address: address,
                    };
                    param.push(params);
                });

                console.log(param)

                //TotalPayment
                var paramheader = {
                    AdvancePayments: totalAdvance,
                    TotalAmountPaid: totalToPay,
                    TotalDiscount: totaldiscount,
                    ProjectCode: pc,
                    PaymentOption: paymentOptionOffice,
                    param: param,
                }

                formData.append('paymentTransactionParamHeader', JSON.stringify(paramheader));

                axios.post('../../api/Transaction/CreateTempBookingMultiple', formData)
                    .then(response => {
                        if (response.data.IsSuccessful) {
                            $('#loading-wrapper').fadeIn();
                            window.location.href = '../Payment/BookingSuccess?Ref=' + response.data.OrderRef + '&IsPaid=false&IsOffice=true';
                        }
                        else {
                            appNotifier.Show('error', 'Lot Booking Failed', response.data.Messages);
                            return false;
                        }
                    });
            },
            CreateTempLotBookingOffice: function myfunction() {
                var param = {
                    AdvancePayment: 0,
                    Lot: lotIdKey,
                    ProjectCode: pc,
                    EmailAddress: un,
                    PaymentPlan: this.CustomerInfo.PaymentTermIdKey,
                    PaymentTermDetails: this.PaymentTermDetails,
                    BillingDetails: this.BillingDetails,
                    AgentIdKey: this.AgentIdKey,
                    AgentFullName: this.AgentFullName,
                    Remarks: this.Remarks,
                    PaymentOption: 'OFFICE'
                };
                console.log(this.BillingDetails)
                //axios.post('../../api/Transaction/CreateTempBooking', param)
                //    .then(response => {
                //        if (!response.data.IsSuccessful) {
                //            appNotifier.Show('error', 'Lot Booking Failed', response.data.Messages);
                //            return false;
                //        } else {
                //            $('#loading-wrapper').fadeIn();
                //            window.location.href = '../Payment/BookingSuccess?Ref=' + response.data.OrderRef + '&IsPaid=false';
                //        }
                //    });
            },
            ValidateStep: function (step) {
                var result = true;
                switch (step) {
                    case 1:
                        if (!app.stringNotNullorEmpty(this.CustomerInfo.PaymentTermIdKey)) {
                            this.ErrorModel.PaymentTermsErrorMessage = 'Payment Term is required.';
                            result = false;
                        }
                        else if (app.stringNotNullorEmpty(this.ErrorModel.PaymentTermsErrorMessage)) {
                            result = false;
                        }
                        else {
                            this.ErrorModel.PaymentTermsErrorMessage = '';
                        }

                        var agentCode = this.CustomerInfo.AgentCode;
                        if (!app.notNullOrUndefined(agentCode)) {
                            agentCode = '';
                        };

                        if (!app.stringNotNullorEmpty(agentCode)) {
                            if (app.stringNotNullorEmpty(this.CustomerInfo.DefaultAgentCode)) {

                            }
                            else {
                                this.ErrorModel.IsAgentValid = false;
                                this.ErrorModel.AgentCodeMessage = 'Agent is required.';
                                result = false;
                            }
                        }
                        else if (!this.ErrorModel.IsAgentValid && app.stringNotNullorEmpty(this.ErrorModel.AgentCodeMessage) && app.stringNotNullorEmpty(agentCode)) {
                            this.ErrorModel.IsAgentValid = false;
                            result = false;
                        } else if (app.stringNotNullorEmpty(agentCode) && !app.stringNotNullorEmpty(this.ErrorModel.AgentCodeMessage)) {
                            this.ErrorModel.IsAgentValid = false;
                            this.ErrorModel.AgentCodeMessage = 'Agent was not validated. Click Validate Agent button to validate the agent.';
                            result = false;
                        }
                        else {
                            this.ErrorModel.IsAgentValid = true;
                            this.ErrorModel.AgentCodeMessage = '';
                        }
                        break;
                    case 3:
                        if (!this.HasAgreedToThePolicy) {
                            this.ErrorModel.IAcceptAndAgreeMessage = 'You must agree to the policy to continue.';
                            result = false;
                        } else {
                            this.ErrorModel.IAcceptAndAgreeMessage = '';
                        }
                        break;

                }
                return result;
            },
            WithAgent: function () {

            },
            NoAgent: function () {
                axios.get('../../api/Transaction/GetSDAgent?projectCode=' + pc)
                    .then(response => {
                        if (response.data.IsSuccessful) {
                            var item = response.data;
                            if (this.HasAgent == false) {
                                this.CustomerInfo.DefaultAgentCode = item.AgentSDCode;
                                this.CustomerInfo.AgentCode = '';
                                this.HasDefaultAgent = true;
                                this.ValidateAgent();
                            }
                            else {
                                this.HasDefaultAgent = false;
                                this.ValidateAgent();
                            }
                        } else {
                            appNotifier.Show('error', 'Agent not found', 'Please contact our customer support for assistance.');
                            return false;
                        }
                    });
            },
            CheckWebcam: function () {
            },
            CheckAgent: function () {
            },
            GetProspectAddress: function () {
                var customerInfo = this.CustomerInfo
            },
            Tester: function () {


                //ditomuna

                //console.log(JSON.stringify(model.CartData[0], 1, 1));
            },

            //Upload Valid 
            ValidateCustomerId: function () {

                if (this.CustomerValidIdArray.name != null && this.HasCustomerId == true) {
                    this.ErrorModel.IdMessage = '';
                }
                else if (this.HasCustomerId == true && this.UseWebcam == true) {
                    this.ErrorModel.IdMessage = '';
                }
                else {
                    this.ErrorModel.IdMessage = 'Please upload any government issued ID.';
                }

                var noIdText = '<h4 class="font-weight-bold"><i class="fa fa-circle-info"></i> Your captured ID will appear here.</h4>';
                var noIdImage = document.getElementById('results').innerHTML.toString();

                if (this.IsUsingLaunchAccount == true && noIdText == noIdImage) {
                    this.ErrorModel.IdMessage = 'Please upload any government issued ID.';
                }
            },

            UploadImage: function () {
                formData.delete('CustomerId');
                formData.delete('CapturedCustomerId');

                var fileAttachment = this.$refs.customerIdFile.files[0];
                var fileSize = fileAttachment.size / 1024 / 1024;
                this.CustomerValidIdArray = fileAttachment;

                if (app.notNullOrUndefined(fileAttachment)) {
                    this.ErrorModel.DiscountIdMessage = '';
                    this.ImagePreview = '../Content/Images/id-icon.png';
                    this.FileAttachmentLabel = 'Any government issued ID';

                    if (fileAttachment.type.split('/')[0] != 'image') {
                        this.ErrorModel.IdMessage = 'Attached file is not in valid format. Please make sure you are attaching an image.';
                    }
                    //else if (fileSize > 5) {
                    //    this.ErrorModel.IdMessage = 'Attached file is greater than 5 MB.';
                    //}
                    else {
                        this.FileAttachmentLabel = fileAttachment.name;

                        var fileReader = new FileReader();
                        fileReader.addEventListener("load", function () {
                            this.HasImage = true;
                            this.ImagePreview = fileReader.result;
                        }.bind(this), false);

                        fileReader.readAsDataURL(fileAttachment);
                        formData.append('CustomerId', fileAttachment);
                        this.HasCustomerId = true;
                    }
                }
            },
            RemoveImage: function () {
                formData.delete('CustomerId');

                this.ErrorModel.DiscountIdMessage = '';
                this.ImagePreview = '../Content/Images/id-icon.png';
                this.FileAttachmentLabel = 'Any government issued ID';
                this.HasImage = false;
                this.HasCustomerId = false;
                this.ErrorModel.IdMessage = 'Please upload any government issued ID.';
            },
            GetCustomerID: function () {
                axios.get('../../api/Transaction/GetCustomerID')
                    .then(response => {
                        //console.log(response.data)
                        if (response.data.IsSuccessful) {
                            this.HasExisitingCustomerId = true;
                            this.HasCustomerId = true;
                            this.IsLaunchAccount = response.data.IsLaunchAccount;
                            //console.log(this.HasCustomerId)
                            if (this.IsLaunchAccount) {
                                this.UseWebcam = true;
                            }
                        }
                        else {
                            this.HasExisitingCustomerId = false;
                            this.HasCustomerId = false;
                            this.IsLaunchAccount = response.data.IsLaunchAccount;
                            if (this.IsLaunchAccount) {
                                this.UseWebcam = true;
                            }
                        }
                    });
            },
            preview_snapshot: function () {
                // freeze camera so user can preview pic
                Webcam.freeze();

                // swap button sets
                document.getElementById('pre_take_buttons').style.display = 'none';
                document.getElementById('post_take_buttons').style.display = '';
            },
            cancel_preview: function () {
                // cancel preview freeze and return to live camera feed
                Webcam.unfreeze();

                // swap buttons back
                document.getElementById('pre_take_buttons').style.display = '';
                document.getElementById('post_take_buttons').style.display = 'none';
            },
            save_photo: function () {
                formData.delete('CapturedCustomerId');
                formData.delete('CustomerId');
                this.HasCustomerId = true;
                // actually snap photo (from preview freeze) and display it
                Webcam.snap(function (data_uri) {
                    // display results in page
                    document.getElementById('results').innerHTML = '<img src="' + data_uri + '" class="image-preview"/>';

                    // swap buttons back
                    document.getElementById('pre_take_buttons').style.display = '';
                    document.getElementById('post_take_buttons').style.display = 'none';

                    //URI to BLOB
                    var blobimage = this.dataURItoBlob(data_uri);
                    var fileReader = new FileReader();
                    fileReader.readAsDataURL(blobimage);
                    formData.append('CapturedCustomerId', blobimage, '@WebAuthObject.AuthenticatedUser.UN');
                });
            },

            //E-Signature Functions
            run_signature: function () {
                //E-Signature Code
                const canvas = document.getElementById('canvas');
                const ctx = canvas.getContext('2d');
                const signaturePad = document.getElementById('signature-pad');
                const clearButton = document.getElementById('clear');
                const saveButton = document.getElementById('save');
                const signature_preview = document.getElementById('signature_preview');

                let drawing = false;
                let lastX = 0;
                let lastY = 0;

                canvas.width = signaturePad.clientWidth;
                canvas.height = signaturePad.clientHeight;

                canvas.addEventListener('mousedown', (e) => {
                    drawing = true;
                    [lastX, lastY] = [e.offsetX, e.offsetY];
                });

                canvas.addEventListener('mousemove', (e) => {
                    if (!drawing) return;
                    ctx.beginPath();
                    ctx.moveTo(lastX, lastY);
                    ctx.lineTo(e.offsetX, e.offsetY);
                    ctx.strokeStyle = '#000';
                    ctx.lineWidth = 2;
                    ctx.lineCap = 'round';
                    ctx.stroke();
                    [lastX, lastY] = [e.offsetX, e.offsetY];
                });

                canvas.addEventListener('mouseup', () => {
                    drawing = false;
                    ctx.closePath();
                });

                canvas.addEventListener('mouseout', () => {
                    drawing = false;
                    ctx.closePath();
                });

                clearButton.addEventListener('click', () => {
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                });


                canvas.addEventListener('touchstart', (e) => {
                    drawing = true;
                    [lastX, lastY] = [e.touches[0].clientX - canvas.offsetLeft, e.touches[0].clientY - canvas.offsetTop];
                });

                canvas.addEventListener('touchmove', (e) => {
                    if (!drawing) return;
                    const currentX = e.touches[0].clientX - canvas.offsetLeft;
                    const currentY = e.touches[0].clientY - canvas.offsetTop;
                    ctx.beginPath();
                    ctx.moveTo(lastX, lastY);
                    ctx.lineTo(currentX, currentY);
                    ctx.strokeStyle = '#000';
                    ctx.lineWidth = 2;
                    ctx.lineCap = 'round';
                    ctx.stroke();
                    [lastX, lastY] = [currentX, currentY];
                });

                canvas.addEventListener('touchend', () => {
                    drawing = false;
                    ctx.closePath();
                });
            },
            save_signature: function () {

                formData.delete('CapturedSignature');
                formData.delete('CustomerId');
                this.HasCustomerId = true;

                const signature_preview = document.getElementById('signature_preview');
                let dataURL = canvas.toDataURL('image/png');

                console.log(dataURL);
                //URI to BLOB
                var blobimage = this.ConvertToBlob(dataURL);
                var fileReader = new FileReader();
                fileReader.readAsDataURL(blobimage);
                formData.append('CapturedSignature', blobimage, '@WebAuthObject.AuthenticatedUser.UN');

                signature_preview.src = dataURL;
                signature_preview.style.display = 'block';

                console.log(formData);
            },
            ConvertToBlob: function (dataURI) {
                // convert base64/URLEncoded data component to raw binary data held in a string
                var byteString;
                if (dataURI.split(',')[0].indexOf('base64') >= 0)
                    byteString = atob(dataURI.split(',')[1]);
                else
                    byteString = unescape(dataURI.split(',')[1]);

                // separate out the mime component
                var mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];

                // write the bytes of the string to a typed array
                var ia = new Uint8Array(byteString.length);
                for (var i = 0; i < byteString.length; i++) {
                    ia[i] = byteString.charCodeAt(i);
                }

                return new Blob([ia], { type: mimeString });
            },
            CheckVoucherCodes: function (LotIdKey, PaymentPlan, VoucherCode, selectedIndex) {
                axios.get('../../api/Transaction/CheckVoucherIfValid?voucherCode=' + VoucherCode + '&paymentPlan=' + PaymentPlan + '&lotIdKey=' + LotIdKey + '&projectCode=' + pc)
                    .then(response => {
                        if (response.data.IsSuccessful) {
                            this.VoucherMessages[selectedIndex] = 'Voucher is valid.'
                            this.VoucherClass[selectedIndex] = true;

                            let discountAmount = response.data.DiscountAmount;
                            let initialPayment = this.CartData[selectedIndex].InitialPayment;
                            this.CartData[selectedIndex].VoucherDiscount = discountAmount;
                            this.CartData[selectedIndex].InitialPayment = initialPayment - discountAmount;
                        }
                        else {
                            this.VoucherMessages[selectedIndex] = 'Voucher is not valid.'
                            this.VoucherClass[selectedIndex] = false;
                            this.VoucherCode[selectedIndex] = '';

                            console.log(this.VoucherMessages[selectedIndex]);
                        }
                    });
            },
            CheckVoucherCode: function (LotIdKey, PaymentPlan, VoucherCode, selectedIndex) {
                //console.log(this.CartData)
                //console.log(this.CartListCheckOut)
                //console.log(LotIdKey)
                //console.log(PaymentPlan)

                var birthDate;
                if (this.IsLaunchAccount) {
                    VoucherCode = "BCTLAUNCH";
                }
                if (app.notNullOrUndefined(this.VoucherCode)) {
                    //Get Birthdate
                    axios.get('../../api/Transaction/GetCustomer?userId=' + uid)
                        .then(response => {
                            birthDate = moment(response.data.Birthdate).format('LL');
                            if (app.notNullOrUndefined(birthDate)) {
                                //Check if buyer/seller
                                axios.get(this.APIURL + '/api/Reference/IsBuyerSeller?LastName=' + CustomerlastName + '&FirstName=' + CustomerFirstName + '&MiddleInitial=' + CustomerMiddleName + '&Bdate=' + birthDate + '&ProjectCode=' + pc)
                                    .then(response => {
                                        if (app.notNullOrUndefined(response.data)) {
                                            if (response.data.IsAgent) {
                                                axios.get('../../api/Transaction/CheckVoucherIfValid?voucherCode=' + VoucherCode + '&paymentPlan=' + PaymentPlan + '&lotIdKey=' + LotIdKey + '&projectCode=' + pc)
                                                    .then(response => {
                                                        if (response.data.IsSuccessful) {
                                                            this.VoucherMessages[selectedIndex] = 'Voucher is valid.'
                                                            this.VoucherClass[selectedIndex] = true;
                                                            let discountAmount = response.data.DiscountAmount;
                                                            let initialPayment = this.CartData[selectedIndex].InitialPayment;
                                                            this.CartData[selectedIndex].VoucherDiscount = discountAmount;
                                                            this.CartData[selectedIndex].InitialPayment = initialPayment - discountAmount;
                                                            console.log(this.CartData)
                                                        }
                                                        else {
                                                            this.VoucherMessages[selectedIndex] = 'Voucher is not valid.'
                                                            this.VoucherClass[selectedIndex] = false;
                                                        }
                                                    });
                                            }
                                            else {
                                                this.VoucherMessages[selectedIndex] = 'You are not an agent from your selected site.'
                                                this.VoucherClass[selectedIndex] = false;
                                            }
                                        }
                                        else {
                                            this.VoucherMessages[selectedIndex] = 'You are not an agent from your selected site.'
                                            this.VoucherClass[selectedIndex] = false;
                                        }
                                    });
                            }
                        });
                }
            },

        },
        mounted: function () {
            if (IsLaunchAccountUser) { 
                this.CustomerInfo.AgentCode = "";
            }
            var windowWidth = $(window).width();
            if (windowWidth < 768) {
                Webcam.set({
                    width: 300,
                    height: 500,
                    image_format: 'png',
                    jpeg_quality: 200
                });
            }
            else {
                Webcam.set({
                    width: 700,
                    height: 405,
                    image_format: 'png',
                    jpeg_quality: 200
                });
            }
            Webcam.attach('#my_camera');

            this.CustomerInfo.IsAgent = IsAgent;
            //console.log(this.PaymentTerms);
            $('#haveAgentModal').modal({ backdrop: 'static', keyboard: false })
            $("#yes").click(function () {
                $("#hasAgent").click();
            });
            $("#no").click(function () {
            });
            $("#agentIdInfo").hide();
            $("#agentIdInfoButton").hover(function () {
                $("#agentIdInfo").show();
            }, function () {
                $("#agentIdInfo").hide();
            });
            $("#advancePayment").hide();
            $('#advancePayment').val('');
            $('#advancePayment').mask('#,##0.00', { reverse: true });
            this.GetLot();
            this.GetCustomerInfo();
            if (this.PaymentTerms.length == 0) {
                this.GetPaymentTerms();
            };
            this.CheckIfLawnOrEstate();
            this.GetCustomerID();
        },
        computed: {
            now: function () {
                const current = new Date();
                const date = `${current.getFullYear()}-${current.getMonth() + 1}-${current.getDate()}`;
                return date;
            },
            TotalToPay: function () {
                var result = 0;
                var discount = 0;
                if (this.BillingDetails.length > 0) {
                    var billing = Enumerable.From(this.BillingDetails).OrderBy(function (x) {
                        return moment(x.DueDate);
                    }).ToArray();

                    if (billing.length > 0 && (billing[0].TransactionTypeCode == "CSH" || billing[0].TransactionTypeCode == "FDP")) {
                        discount = billing[0].Discount;
                        result = billing[0].Ammortization;
                    }
                    else {
                        result = billing[0].Ammortization;
                    }
                }

                var lessDiscount = result - discount;
                this.GrandTotal = app.formatNumber(isNaN(lessDiscount) ? 0 : lessDiscount, 2);
                return app.formatNumber(isNaN(result) ? 0 : result, 2);
            },

            SubTotal: function () {
                var result = 0;
                var discount = 0;
                if (this.BillingDetails.length > 0) {
                    var billing = Enumerable.From(this.BillingDetails).OrderBy(function (x) {
                        return moment(x.DueDate);
                    }).ToArray();

                    if (billing.length > 0 && (billing[0].TransactionTypeCode == "CSH" || billing[0].TransactionTypeCode == "FDP")) {
                        discount = billing[0].Discount;
                        result = billing[0].Ammortization;
                    }
                    else {
                        result = billing[0].Ammortization;
                    }
                }

                result = result - discount;
                return app.formatNumber(isNaN(result) ? 0 : result, 2);
            },
            TotalAdvanceCart: function () {
                let totalAdvanceAmount = 0;
                if (this.CartData.length > 0) {
                    for (let i = 0; i < this.CartData.length; i++) {
                        totalAdvanceAmount += isNaN(parseFloat(this.CartData[i].AdvancePayment)) ? 0 : parseFloat(this.CartData[i].AdvancePayment);
                        this.TotalDiscount += isNaN(parseFloat(this.CartData[i].Discount)) ? 0 : parseFloat(this.CartData[i].Discount);
                    }
                    this.TotalAdvancePayment = isNaN(parseFloat(totalAdvanceAmount)) ? 0 : parseFloat(totalAdvanceAmount);
                    return app.formatNumber(isNaN(parseFloat(totalAdvanceAmount)) ? 0 : parseFloat(totalAdvanceAmount), 2);
                }
            },
            TotalGrandCart: function () {
                let totalAdvanceAmount = 0;
                let TotalInitPayment = 0;
                if (this.CartData.length > 0) {
                    for (let i = 0; i < this.CartData.length; i++) {
                        totalAdvanceAmount += isNaN(parseFloat(this.CartData[i].AdvancePayment)) ? 0 : parseFloat(this.CartData[i].AdvancePayment);
                        TotalInitPayment += parseFloat(this.CartData[i].InitialPayment);
                    }
                    this.TotalPayment = parseFloat(totalAdvanceAmount) + parseFloat(TotalInitPayment);

                    //Check if exceeds the maximum amount of a certain payment channel
                    var GrandTotal = parseFloat(totalAdvanceAmount) + parseFloat(TotalInitPayment);
                    var IsGcashActive = false;
                    var IsPaymayaActive = false;

                    if (GrandTotal <= 30000) {
                        IsGcashActive = true;
                    }
                    if (GrandTotal <= 15000) {
                        IsPaymayaActive = true;
                    }

                    //Set the payment channel's availability
                    this.Dragonpay.Gcash = IsGcashActive
                    this.Dragonpay.Paymaya = IsPaymayaActive

                    return app.formatNumber(isNaN(parseFloat(totalAdvanceAmount) + parseFloat(TotalInitPayment)) ? 0 : parseFloat(totalAdvanceAmount) + parseFloat(TotalInitPayment), 2);
                }
            }
        },
        watch: {
            //'CustomerInfo.AgentCode': function (val) {
            //    if (!app.stringNotNullorEmpty(val)) {
            //        this.ErrorModel.AgentCodeMessage = '';
            //    }
            //},
            IsAdvancePayment: function (val) {
                if (!val) {
                    $('#advancePayment').val('');
                    this.ErrorModel.AdvancePaymentErrorMessage = '';
                    ComputeGrandTotal('#advancePayment');
                }
            },
            HasAgent: function (val) {
                this.CustomerInfo.PaymentTermIdKey = "";
                this.BillingDetails = [];
                if (app.stringNotNullorEmpty(this.CustomerInfo.PaymentTermIdKey) && !val) {
                    //this.ValidatePaymentTermCanUse(this.CustomerInfo.PaymentTermIdKey);
                    this.ErrorModel.IsAgentValid = true;
                    this.ErrorModel.AgentCodeMessage = '';
                }
                else if (!val) {
                    this.ErrorModel.IsAgentValid = true;
                    this.ErrorModel.AgentCodeMessage = '';
                }
                else {
                    this.ErrorModel.PaymentTermsErrorMessage = '';
                }
            }
        }
    });

    function getCartData() {
        var data = [];
        var isValidPaymentPlan = true;
        $('tr.cart-data').each(function () {
            var PaymentPlan = $(this).find('.cart-paymentplan option:selected').val();
            var PaymentPlanCode = $(this).find('.cart-paymentplan option:selected').text();
            //console.log(Select_Stockcode);//  
            var LotDescription = $(this).find('.cart-lotdescription').val();
            var lotprice = $(this).find('.cart-price').val();
            var lotidKey = $(this).find('.hiddenlotidkey').val();

            var hiddenNumberOfLots = $(this).find('td .hiddenNumberOfLots').val();

            var mcfValue = $(this).find('td .hiddenValue').val();
            var isAmount = $(this).find('td .hiddenIsAmount').val();
            var isPercent = $(this).find('td .hiddenIsPercent').val();

            //var SectorComposedId = SectorId + '_' + SectorKey;
            //console.log(SectorComposedId);
            var mcfReserved = 0;
            var mcfPercent = 0;

            if (isAmount == true) {
                mcfReserved = mcfValue * (app.notNullOrUndefined(hiddenNumberOfLots) ? hiddenNumberOfLots : 1);
            } else if (isPercent) {
                mcfPercent = (mcfValue / 100);
                var mcfValue1 = lotprice * mcfPercent;
                mcfReserved = mcfValue1;

            }


            var cartData = {
                'LotIdKey': lotidKey,
                'PaymentPlan': PaymentPlan,
                'LotDescription': LotDescription,
                'LotPrice': lotprice,
                'PaymentPlanCode': PaymentPlanCode,
                'InitialPayment': 0,
                'Discount': 0,
                'AdvancePayment': 0,
                'BillingDetails': [],
                'PaymentTermDetails': [],
                'MCFReservered': mcfReserved,
                'VoucherDiscount': 0,
            }

            if (PaymentPlan == "") {
                isValidPaymentPlan = false;
            }


            data.push(cartData);
        });

        model.ErrorModel.IsPaymentTermsValid = isValidPaymentPlan;
        return data;
    };

    //function ComputedGrandTotalCart() {
    //    var result = 0;

    //    let TotalAdvance = 0;

    //    for (let i = 0; i < model.CartData.length; i++) {
    //        TotalAdvance += parseFloat(model.CartData[i].AdvancePayment);
    //    }
    //    console.log(JSON.stringify(model.CartData, 1, 1));
    //    console.log(TotalAdvance);

    //}

    function ComputeGrandTotal(obj) {
        var result = 0;
        var amountToPayString = model.TotalToPay.toString();
        var discount = model.LotInfo.DiscountDecimal;

        if (amountToPayString.indexOf(',') > -1) {
            amountToPayString = amountToPayString.replace(/,/g, "");
        };

        var advancePaymentString = 0;
        if (app.stringNotNullorEmpty($(obj).val()) && app.notNullOrUndefined($(obj).val())) {
            advancePaymentString = $(obj).val().toString();

            if (advancePaymentString.indexOf(',') > -1) {

                advancePaymentString = advancePaymentString.replace(/,/g, "");
            };
        }

        var advancePayment = isNaN(parseFloat(advancePaymentString)) ? 0 : parseFloat(advancePaymentString);

        var amountToPay = parseFloat(amountToPayString) - discount;

        result = amountToPay + advancePayment;


        model.AdvancePayment = advancePayment;

        model.GrandTotal = app.formatNumber(isNaN(result) ? 0 : result, 2);
    }

    $('#advancePayment').keyup(function () {
        ComputeGrandTotal(this);
    })

    //$(document).keyup(".cart-advance", function () {
    //    ComputedGrandTotalCart();
    //});


    $(document).on("change", ".cart-paymentplan", function () {

        var PaymentPlan = $(this, ":selected");
        var IsValid = model.ValidatePaymentTermCanUseCart(PaymentPlan.val());

        if (IsValid == true) {

            $(this).closest("tr").find('td .cart-agent-validation').html('&nbsp');
            $(this).closest("tr").find('td .hiddenvalidator').val('true');
        }
        else {
            $(this).closest("tr").find('td .cart-agent-validation').html('Agent is required to use this payment term.');
            $(this).closest("tr").find('td .hiddenvalidator').val('false');
        }

        if (PaymentPlan.val() == "") {
            $(this).closest("tr").find('td .payment-term-validation').html('Please choose a payment term before you proceed.');
            $(this).closest("tr").find('td .hiddenvalidator').val('false');
        }
        else {
            $(this).closest("tr").find('td .payment-term-validation').html('&nbsp');
        }
        //console.log(PaymentPlan.val());
    });

    $(document).on("click", ".cart-show-terms", function () {
        //dito     
        var a = $(this).closest("tr").find('td .cart-paymentplan option:selected');
        var lotprice = $(this).closest("tr").find('td .cart-price').val();
        var paymentPlan = a.val();
        var agentvlidator = $(this).closest("tr").find('td .cart-agent-validation').html();
        model.BillingDetails = [];
        model.PaymentTermDetails = [];

        //var SectorId = $(this).closest("tr").find('td .hiddenSectorId').val();
        //var SectorKey = $(this).closest("tr").find('td .hiddenSectorKey').val();
        var hiddenNumberOfLots = $(this).closest("tr").find('td .hiddenNumberOfLots').val();

        var mcfValue = $(this).closest("tr").find('td .hiddenValue').val();
        var isAmount = $(this).closest("tr").find('td .hiddenIsAmount').val();
        var isPercent = $(this).closest("tr").find('td .hiddenIsPercent').val();

        //var SectorComposedId = SectorId + '_' + SectorKey;
        //console.log(SectorComposedId);
        var mcfReserved = 0;
        var mcfPercent = 0;

        if (isAmount == true) {
            mcfReserved = mcfValue * (app.notNullOrUndefined(hiddenNumberOfLots) ? hiddenNumberOfLots : 1);
        } else if (isPercent) {
            mcfPercent = (mcfValue / 100);
            var mcfValue1 = lotprice * mcfPercent;
            mcfReserved = mcfValue1;

        }
        //console.log(mcfValue);
        //console.log(isAmount);
        //console.log(isPercent);
        //console.log(mcfReserved);

        if ($(this).closest("tr").find('td .hiddenvalidator').val() == 'true') {
            $('#paymentSchedule').modal({ backdrop: 'static', keyboard: false });
            if (app.notNullOrUndefined(paymentPlan)) {
                axios.get(model.APIURL + 'api/Reference/GetPaymentPlanDetailsByPaymentPlanId?paymentPlan=' + paymentPlan)
                    .then(response => {
                        var terms = [];
                        var paymentTerms = Enumerable.From(response.data).OrderBy(function (x) {
                            return x.DisplayOrder;
                        }).ToArray();

                        //console.log(paymentTerms);
                        //view term
                        $.each(paymentTerms, function (i, v) {
                            terms.push({
                                Id: app.generateUUID(),
                                CompositeKey: moment().format('YYYYMMDD'),
                                PaymentPlanDetailId: v.Id,
                                PaymentPlanDetailKey: v.Key,
                                Interval: v.Interval,
                                Amount: 0,
                                StartDate: '',
                                PercentValue: v.PercentValue,
                                NumberOfInstallment: v.NumberOfInstallment,
                                InterestRate: v.InterestRate,
                                PaymentPlanBaseId: v.PaymentPlanBase.Id,
                                PaymentPlanBaseKey: v.PaymentPlanBase.Key,
                                TransactionTypeId: v.TransactionType.Id,
                                TransactionTypeKey: v.TransactionType.Key,
                                TransactionTypeCode: v.TransactionTypeCode,
                                PaymentPlanBaseName: v.PaymentPlanBaseName,
                                DisplayOrder: v.DisplayOrder,
                                Discount: 0,
                                DiscountPercent: v.DiscountPercent,
                                MCFInstallment: v.MCFInstallment
                            });

                            model.PaymentTermDetails = terms;
                        });

                        model.GenerateBillingCart(terms, lotprice, mcfReserved);
                       
                    });
            }
        }

    });
})
//$(function () {
//    $("#APcheckbox").click(function () {
//        if ($(this).is(":checked")) {
//            $("#advancePayment").show();
//        } else {
//            $("#advancePayment").hide();
//        }
//    });
//});


$(document).on('click', 'a.scroll-top', function (e) {
    var $anchor = $(this);
    $('html, body').stop().animate({
        scrollTop: ($($anchor.attr('href')).offset().top)
    }, 0, 'easeInOutExpo');
    e.preventDefault();
});


function dataURItoBlob(dataURI) {
    console.log(dataURI);
    // convert base64/URLEncoded data component to raw binary data held in a string
    var byteString;
    if (dataURI.split(',')[0].indexOf('base64') >= 0)
        byteString = atob(dataURI.split(',')[1]);
    else
        byteString = unescape(dataURI.split(',')[1]);

    // separate out the mime component
    var mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];

    // write the bytes of the string to a typed array
    var ia = new Uint8Array(byteString.length);
    for (var i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
    }

    return new Blob([ia], { type: mimeString });
}

