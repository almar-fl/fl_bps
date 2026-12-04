$(function () {

    var model = new Vue({
        el: '#statementOfAccountApprovalModel',
        data: {
            ProjectCode: '',
            CancelledReferenceNo: '',
            Projects: [],
            ApprovalList: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
                Project: 'HO'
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
                        this.TableFilterModel.Project = response.data.Projects[0];
                    });
            },
            ChangeProject: function () {
                this.TableFilterModel.Project = this.ProjectCode;
            },
            //CheckLotApprovalExpiredTransactions: function () {
            //    axios.get('../../api/Administration/CheckLotApprovalExpiredTransactions?projectCode=' + this.TableFilterModel.Project)
            //        .then(response => {
            //            appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Lot Booking Payment Approval Succesful' : 'Lot Booking Payment Approval Failed', response.data.Messages);
            //            if (response.data.IsSuccessful) {
            //                this.GetList();
            //            }
            //        });
            //},
            GetList: function () {
                var model = this;

                axios.post('../../api/Administration/GetListStatementOfAccountPaymentApprovalTable', model.TableFilterModel)
                    .then(response => {
                        console.log(response.data);
                        this.ApprovalList = response.data.Data;
                        this.TableFilterModel.PageIndex = response.data.PageIndex;
                        this.TableFilterModel.TotalRows = response.data.TotalRows;
                    });
            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetList();
            },
            TableNextPage: function (val) {
                this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetList();
            },
            Approve: function (orderRef) {
                axios.get('../../api/Administration/ApproveStatementOfAccountPayment?orderRef=' + orderRef)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Statement Of Account Payment Approval Succesful' : 'Statement Of Accountg Payment Approval Failed', response.data.Messages);
                        if (response.data.IsSuccessful) {
                            this.GetList();
                        }
                    });
            },
            SetCancelled: function (ReferenceNo) {
                this.CancelledReferenceNo = ReferenceNo;
            },
            Cancel: function () {
                axios.get('../../api/Administration/CancelStatementOfAccountPayment?ReferenceNo=' + this.CancelledReferenceNo)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Statement Of Account Payment Cancellation Succesful' : 'Statement Of Account Payment Cancellation Failed', response.data.Messages);
                        if (response.data.IsSuccessful) {
                            this.GetList();
                        }
                    });
                $("#cancelledModal").modal('hide');
            }

        },
        mounted: function () {
            this.GetFilters();
            this.GetList();
        },
        watch: {
            'ProjectCode': function () {
                this.TableFilterModel.PageIndex = 0;
                this.debouncedGetList();
            },
            'TableFilterModel.SearchTerm': function () {
                this.TableFilterModel.PageIndex = 0;
                this.debouncedGetList();
            },
            'TableFilterModel.NumberOfRows': function (val) {
                this.TableFilterModel.NumberOfRows = val;
                this.TableFilterModel.TotalRows = 0;

                this.GetList();
            }
        },
        created: function () {

            this.debouncedGetList = _.debounce(this.GetList, 500);

        }
    });

})