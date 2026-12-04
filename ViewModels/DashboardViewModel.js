$(function () {
    var InvestmentChart;
    var model = new Vue({
        el: '#dashboardModel',
        data: {
            //APIURL: 'http://localhost:51470/',
            APIURL: pscAPI,
            ProjectCode: undefined,
            Projects: [],
            LandOwnerId: undefined,
            LandOwners: [],
            ErrorModel: {
                ProjectCodeErrorMessage: '',
                LandOwnerErrorMessage: ''
            },
            ProjectLocations: [],
            IsFirstLogIn: true,
            ProjectCodes: '',
            AccountInformations: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 100,
                PageIndex: 0,
                TotalRows: 0,
                EmailAddress: '',
                Username: userUN,
                ProjectCodes: userPC
            },
            SelectedLot: '',
            SelectedLotAmount: 0,
            SelectedCurrentAmount: 0,
            AnnualPercentageReturn: 0,
            Revenue: 0,
            HasPriceIncrease: false,
            NoPaymentReminder: false,
            RaffleList: [],
            RaffleTrackerList: [],
            RaffleTableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 100,
                PageIndex: 0,
                TotalRows: 0,
                Project: ''
            },
            TotalTicketCount: 0,
        },
        methods: {
            CheckLotReservation: function () {
                var path = $('#path').val();
                var isViewed = $('#isViewed').val();
                var param = {
                    Path: path
                };
                axios.post('../../api/Transaction/CheckWebsiteLotBookingCookie', param)
                    .then(response => {
                        if (response.data.IsSuccessful) {
                            if (isViewed == 0) {
                                $('#loading-wrapper').fadeIn();
                                window.location.href = "/LotBooking" + path;
                            }
                        } else {
                        }
                    });
            },

            GetInfo: function () {
                var model = this;

                axios.post('../../api/Transaction/GetCustomerPortalAccountInfoTable', model.TableFilterModel)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.AccountInformations = response.data.Data;
                            this.SelectedLot = [response.data.Data[0].ProjectCode, response.data.Data[0].LotIdKey, response.data.Data[0].PurchaseAgreementNumber];
                            this.ViewInvestment();
                        }
                    });
            },

            FilterIncrease: function (dates, prices) {
                if (dates.length === 0 || prices.length === 0) {
                    return [];
                }

                if (dates.length !== prices.length) {
                    console.error("Dates and prices arrays must have the same length.");
                    return [];
                }

                const resultDates = [];
                const resultPrices = [];
                let lastPrice = -1; // Initialize with a value lower than any possible price

                for (let i = 0; i < prices.length; i++) {
                    const currentDate = dates[i];
                    const currentPrice = prices[i];

                    if (currentPrice > lastPrice) {
                        resultDates.push(currentDate);
                        resultPrices.push(currentPrice);
                        lastPrice = currentPrice;
                    }
                }
                return {
                    dates: resultDates,
                    prices: resultPrices
                };
            },

            ViewInvestment: function () {

                var LotId = this.SelectedLot[1];
                var ProjectCode = this.SelectedLot[0];
                var PurchaseAgreementNumber = this.SelectedLot[2];
                var url = this.APIURL + 'api/Reference/GetLot?id=' + LotId + '&projectCode=' + ProjectCode;

                axios.get(this.APIURL + '/api/Reference/GetContractByPaNoProject?paNumber=' + PurchaseAgreementNumber + '&projectCode=' + ProjectCode)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.SelectedLotAmount = response.data.TotalPriceAmount;
                        }
                    });

                axios.get(url)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            var PhaseIdKey = response.data.Phase.Id + '_' + response.data.Phase.Key;
                            var SectorIdKey = response.data.Sector.Id + '_' + response.data.Sector.Key;
                            var LotClassIdKey = response.data.LotClass.Id + '_' + response.data.LotClass.Key;

                            axios.get(this.APIURL + 'api/Reference/GetLotPriceLists?ProjectCode=' + ProjectCode + '&PhaseIdKey=' + PhaseIdKey + '&SectorIdKey=' + SectorIdKey + '&LotClassIdKey=' + LotClassIdKey)
                                .then(response => {
                                    if (app.notNullOrUndefined(response.data)) {
                                        const DateList = [];
                                        const PriceList = [];
                                        const PerAnnumList = [];

                                        $.each(response.data, function (i, v) {
                                            DateList.push(moment(v.EffectivityDate).format('MMMM YYYY'));
                                            PriceList.push(v.LotPrice);

                                            PerAnnumList.push({
                                                Year: moment(v.EffectivityDate).format('YYYY'),
                                                Amount: v.LotPrice
                                            });
                                        });

                                        let currentYear = new Date().getFullYear();
                                        const currentYearReturn = [];

                                        $.each(PerAnnumList, function (i, v) {
                                            if (currentYear == v.Year) {
                                                //currentYearReturn.push({
                                                //    Year: moment(v.Year).format('YYYY'),
                                                //    Amount: v.Amount
                                                //});
                                                currentYearReturn.push(v.Amount);
                                            }
                                        });

                                        var maxValue = Math.max.apply(Math, currentYearReturn);
                                        var minValue = Math.min.apply(Math, currentYearReturn);

                                        var increase = maxValue - minValue;
                                        var percentage = (increase / minValue) * 100;
                                        //this.AnnualPercentageReturn = parseFloat(percentage);

                                        const filteredData = this.FilterIncrease(DateList, PriceList);

                                        const xValues = filteredData.dates;
                                        const yValues = filteredData.prices;
                                        let delayed;

                                        this.SelectedCurrentAmount = yValues[yValues.length - 1];
                                        this.Revenue = this.SelectedCurrentAmount - this.SelectedLotAmount;

                                        var AbsoluteReturn = this.SelectedCurrentAmount - this.SelectedLotAmount;
                                        var AnnualReturn = (AbsoluteReturn / this.SelectedLotAmount) * 100;
                                        var AnnualizedReturn = ((1 + AnnualReturn) + (1 / 1460) - 1) * 100;

                                        this.AnnualPercentageReturn = AnnualReturn;

                                        if (yValues[0] == yValues[yValues.length - 1]) {
                                            this.HasPriceIncrease = false;
                                            //InvestmentChart.destroy();
                                        }
                                        else if (yValues[0] < yValues[yValues.length - 1]) {
                                            this.HasPriceIncrease = true;

                                            if (InvestmentChart) {
                                                InvestmentChart.destroy();
                                            }

                                            InvestmentChart = new Chart("myChart", {
                                                type: "line",
                                                data: {
                                                    labels: xValues,
                                                    datasets: [{
                                                        label: 'Lot Price',
                                                        fill: false,
                                                        lineTension: 0,
                                                        backgroundColor: "rgba(200, 177, 47, 1)",
                                                        borderColor: "rgb(200, 177, 47)",
                                                        data: yValues
                                                    }]
                                                },
                                                options: {
                                                    animation: {
                                                        onComplete: () => {
                                                            delayed = true;
                                                        },
                                                        delay: (context) => {
                                                            let delay = 0;
                                                            if (context.type === 'data' && context.mode === 'default' && !delayed) {
                                                                delay = context.dataIndex * 300 + context.datasetIndex * 100;
                                                            }
                                                            return delay;
                                                        },
                                                    },
                                                    scales: {
                                                        y: {
                                                            min: yValues[0],
                                                            max: yValues[yValues.length - 1] + 1000,
                                                            ticks: {
                                                                color: '#006a40',
                                                            }
                                                        },
                                                        x: {
                                                            ticks: {
                                                                color: '#006a40',
                                                            }
                                                        },
                                                    }
                                                },
                                            });
                                            InvestmentChart.update();
                                        }
                                    }
                                    else {
                                        this.HasPriceIncrease = false;
                                    }
                                });
                        }
                    });
            },
            PaySOA: function (item) {
                var url = "~/../Home/PaymentOption?cutOffDate=" + item.CutOffDateFormatted + "&paNo=" + item.PurchaseAgreementNumber + "&projectCode=" + item.ProjectCode + "&status=" + item.Status + "&IsAdvancePayment=false";
                window.open(url, "_blank");
            },
            GetRaffleTracker: function () {
                var model = this;

                axios.post('../../api/Transaction/GetUserRaffleTrackerListTable', model.TableFilterModel)
                    .then(response => {
                        this.RaffleTrackerList = response.data.Data;
                        this.RaffleTableFilterModel.PageIndex = response.data.PageIndex;
                        this.RaffleTableFilterModel.TotalRows = response.data.TotalRows;

                        this.TotalTicketCount = response.data.TotalTicketCount;
                    });
            },

        },
        mounted: function () {
            this.GetInfo();
            this.GetRaffleTracker();
            this.ProjectCodes = ProjectCodes;
            this.IsFirstLogIn = isfirstlogin;
            this.CheckLotReservation();

            //$('#raffleModal').modal('show');

            // Reference the auto-generated hub.
            //var notificationHub = $.connection.notificationHub;

            // Create a function that the hub can call to broadcast messages.
            //notificationHub.client.receiveNotification = function (message) {
            //    alert("New notification: " + message);
            //    appNotifier.Show('success', 'ANNOUNCEMENT', message);
            //};
        }
    });

})