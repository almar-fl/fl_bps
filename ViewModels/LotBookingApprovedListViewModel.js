$(function () {

    var model = new Vue({
        el: '#lotBookingApprovedListModel',
        data: {
            APIURL: pscAPI,
            Id: 0,
            Code: '',
            Name: '',
            ProjectCode: '',
            ORnumber: '',
            Projects: [],
            List: [],
            PaymentTransactionsList: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
                Project: '',
                PaymentOptions: '58',
                ORPosting: false,
            },
        },
        methods: {
            GetFilters: function () {
                axios.get('../../api/Administration/GetCustomerListReportFilter')
                    .then(response => {
                        var mapItemProjects = $.map(response.data.Projects, function (item) {
                            return result = {
                                Text: item,
                                Value: item
                            };
                        });

                        this.ProjectCode = response.data.Projects[0];
                        this.Projects = mapItemProjects;
                        this.GetPaymentTransactions(this.ProjectCode);
                    });
            },
            GetPaymentTransactions: function (ProjectCode) {
                var model = this;
                this.TableFilterModel.Project = this.ProjectCode;
                axios.post('../../api/Administration/GetPaymentTransactionsListTable', model.TableFilterModel)
                    .then(response => {
                        this.TableFilterModel.PageIndex = response.data.PageIndex;
                        this.TableFilterModel.TotalRows = response.data.TotalRows;
                        var paymentTransactionList = [];

                        $.each(response.data.Data, function (i, v) {

                            paymentTransactionList.push({
                                PurchaseAgreementNumber: v.PurchaseAgreementNumber,
                                Amount: v.Amount,
                                Remarks: v.Remarks,
                                AgentFullName: v.AgentFullName,
                                IsOR: v.IsOR,
                                OrNumber: v.OrNumber,
                                OrderRef: v.OrderRef,
                                PaymentOptionId: v.PaymentOptionId,
                                LotDescription: v.LotDescription,
                                CreatedBy: v.CreatedBy,
                                CustomerFullName: v.CustomerFullName,
                                Address: v.Address,
                                NetComm: v.NetComm
                            });
                        });
                        this.PaymentTransactionsList = paymentTransactionList;
                        console.log(this.PaymentTransactionsList)
                    });
            },
            ChangeProject: function () {
                this.TableFilterModel.Project = this.ProjectCode;
                this.GetPaymentTransactions(this.ProjectCode);
            },
            ChangePaymentOption: function () {
                this.TableFilterModel.PaymentOptions = this.TableFilterModel.PaymentOptions;
                this.GetPaymentTransactions(this.ProjectCode);
            },
            ChangeORPostingStatus: function () {
                this.TableFilterModel.ORPosting = this.TableFilterModel.ORPosting;
                this.GetPaymentTransactions(this.ProjectCode);
            },
            PostOR: function (index) {
                //alert($("#" + index + "").val());

                //console.log(this.PaymentTransactionsList[index].OrNo);

                var paramHeader = [{
                    ProjectCode: 'GNE',
                    PaNo: this.PaymentTransactionsList[index].PurchaseAgreementNumber,
                    OrDate: moment().format('L'),
                    OrAmount: this.PaymentTransactionsList[index].Amount,
                    PenaltyAmount: "0.00",
                    OrNo: this.PaymentTransactionsList[index].OrNo,
                    Discount: "0",
                    BasicComAmount: this.PaymentTransactionsList[index].NetComm,
                    Remarks: "Initial Payment",
                    PaymentMode: (this.PaymentTransactionsList[index].PaymentOptionId == "58") ? "Cash" : "Portal",
                }];

                axios.post(pscAPI + '/api/Reference/OrApiUpload', paramHeader)
                    .then(response => {
                        if (response.data.NumberOfSavedRecord != 0) {
                            axios.post('../../api/Administration/UpdateORStatus?ReferenceNo=' + this.PaymentTransactionsList[index].OrderRef + '&ORNumber=' + this.PaymentTransactionsList[index].OrNo)
                                .then(response => {
                                    if (app.notNullOrUndefined(response.data)) {
                                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'OR Posting Successful' : 'OR Posting Failed', response.data.Messages);
                                        model.TableFilterModel = model.TableFilterModel;
                                        this.GetPaymentTransactions(this.ProjectCode);
                                    }
                                });
                            }
                        });
            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetPaymentTransactions();
            },
            TableNextPage: function (val) {
                this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetPaymentTransactions();
            },
            GetList: function () {
                axios.get('../../api/Administration/GetListPaymentTransactions')
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.List = response.data;
                        }
                    });
            },
        },
        mounted: function () {
            this.GetFilters()
        },
        watch: {
            'TableFilterModel.SearchTerm': function () {
                this.TableFilterModel.PageIndex = 0;
                this.debouncedGetList();
            },
            'TableFilterModel.NumberOfRows': function (val) {
                this.TableFilterModel.NumberOfRows = val;
                this.TableFilterModel.TotalRows = 0;

                this.GetPaymentTransactions();
            }
        },
        created: function () {

            this.debouncedGetList = _.debounce(this.GetPaymentTransactions, 500);

        }
    });

})