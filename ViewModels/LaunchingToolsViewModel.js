$(function () {
    var model = new Vue({
        el: '#launchingToolsModel',
        data: {
            APIURLMap: mapAPI,
            APIURL: pscAPI,
            Projects: [],
            ProjectCode: '',
            ReferenceNumber: '',
            Username: '',
            PurchaseAgreementNumber: '',
            CartUsername: '',
            Message: '',
            OrderReference1: '',
            OrderReference2: '',
            ErrorModel: {
                ReferenceNumber: '',
                Username: '',
                PurchaseAgreementNumber: '',
                CartUsername: '',
            },
            ResultMessage: {
                Message: '',
                IsSuccessful: false,
            },
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
                Project: 'GNE',
                StatusCode: 'LOT_STATUS_A'
            },
            LotList: [],
        },
        methods: {
            GetProjects: function () {
                axios.get('../../api/Administration/GetCustomerListReportFilter')
                    .then(response => {
                        var mapItemProjects = $.map(response.data.Projects, function (item) {
                            return result = {
                                Text: item,
                                Value: item
                            };
                        });

                        this.ProjectCode = response.data.Projects[1];
                        this.Projects = mapItemProjects;
                        this.GetLotList();
                    });
            },
            SetLotToAvailable: function (LotId, LotKey, LotDescription) {
                $('#loading-wrapper').fadeIn();
                var model = this;
                var param = {
                    Id: LotId,
                    Key: LotKey,
                    ProjectCode: model.TableFilterModel.Project,
                    StatusCode: 'LOT_STATUS_A',
                    Remarks: 'Status change to available by ' + adminUsername,
                };
                axios.post('../../api/Administration/SetLotStatus', param)
                    .then(response => {
                        if (response.data.IsSuccessful) {
                            appNotifier.Show('success', 'Lot Response', [LotDescription + ' has been set to hold status.']);
                            this.GetLotList();
                        }
                        else {
                            appNotifier.Show('success', 'Lot Response', ['Error on updating the lot. Please contact the system administrator.']);
                        }
                    });
            },
            SetLotToHold: function (LotId, LotKey, LotDescription) {
                $('#loading-wrapper').fadeIn();
                var model = this;
                var param = {
                    Id: LotId,
                    Key: LotKey,
                    ProjectCode: model.TableFilterModel.Project,
                    StatusCode: 'LOT_STATUS_H',
                    Remarks: 'Status held by ' + adminUsername,
                };
                axios.post('../../api/Administration/SetLotStatus', param)
                    .then(response => {
                        if (response.data.IsSuccessful) {
                            appNotifier.Show('success', 'Lot Response', [LotDescription + ' has been set to hold status.']);
                            this.GetLotList();
                        }
                        else {
                            appNotifier.Show('success', 'Lot Response', ['Error on updating the lot. Please contact the system administrator.']);
                        }
                    });
            },
            GetLotList: function () {
                $('#loading-wrapper').fadeIn();
                var model = this;
                model.TableFilterModel.Project = model.ProjectCode;
                axios.post('../../api/Administration/GetLotAndStatusByProjectList', model.TableFilterModel)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.LotList = response.data.Data;
                            this.TableFilterModel.PageIndex = response.data.PageIndex;
                            this.TableFilterModel.TotalRows = response.data.TotalRows
                        }
                    });
            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetLotList();
            },
            TableNextPage: function (val) {
                this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetLotList();
            },
            LinkLot: function () {
                this.ResultMessage.Message = [];
                var valid = true;

                if (!app.stringNotNullorEmpty(this.Username)) {
                    this.ResultMessage.Message = "‣ Username is required";
                    valid = false;
                }

                if (!app.stringNotNullorEmpty(this.PurchaseAgreementNumber)) {
                    this.ResultMessage.Message = "‣ Purchase Agreement Number is required";
                    valid = false;
                }
                if (valid) {
                    var param = {
                        ProjectCode: this.ProjectCode,
                        PurchaseAgreementNumber: this.PurchaseAgreementNumber,
                        ContractDate: moment().format('L'),
                        DatePosted: moment().format('L'),
                        ProspectId: "DE79BC99-F81A-454A-8452-403CFF550230",
                        ProspectKey: "20231023",
                        LastModifiedBy: "customer_portal"
                    };
                    axios.post('../../api/Administration/UpdateContractByLinkLot', param)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                this.ResultMessage.IsSuccessful = response.data.IsSuccessful;
                                this.ResultMessage.Message = response.data.Messages;
                                this.ClearValues();
                            }
                            else {
                                this.ResultMessage.IsSuccessful = response.data.IsSuccessful;
                                this.ResultMessage.Message = response.data.Messages;
                            }
                        });
                }
            },
            ClearCart: function () {
                this.ResultMessage.Message = [];
                var valid = true;

                if (!app.stringNotNullorEmpty(this.CartUsername)) {
                    this.ResultMessage.Message = "‣ Username is required";
                    valid = false;
                }
                if (valid) {
                    axios.post('../../api/Administration/ClearCart?Username=' + this.CartUsername)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                this.ResultMessage.IsSuccessful = response.data.IsSuccessful;
                                this.ResultMessage.Message = response.data.Messages;
                                this.ClearValues();
                            }
                            else {
                                this.ResultMessage.IsSuccessful = response.data.IsSuccessful;
                                this.ResultMessage.Message = response.data.Messages;
                            }
                        });
                }
            },
            ChangeProject: function () {
                this.SelectedProjectCode = this.ProjectCode;
            },
            CheckNullPA: function (PaymentOption) {
                axios.get('../../api/Administration/CheckNullPA?PaymentOption=' + PaymentOption)
                    .then(response => {
                        if (response.data.IsSuccessful) {
                            this.ResultMessage.IsSuccessful = response.data.IsSuccessful;
                            this.ResultMessage.Message = "‣ Updated " + response.data.Count + " Purchase Agreement number successfully.";
                            this.ClearValues();
                        }
                        else {
                            this.ResultMessage.IsSuccessful = response.data.IsSuccessful;
                            this.ResultMessage.Message = "‣ Failed to update Purchase Agreement number.";
                        }
                    });
            },
            CheckNullPAbyOrderRef: function (OrderRef) {
                if (this.OrderReference1 != "") {
                    axios.get('../../api/Administration/CheckNullPAbyOrderRef?OrderRef=' + this.OrderReference1)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                this.ResultMessage.IsSuccessful = response.data.IsSuccessful;
                                this.ResultMessage.Message = "‣ Updated " + response.data.Count + " Purchase Agreement number successfully.";
                                this.ClearValues();
                            }
                            else {
                                this.ResultMessage.IsSuccessful = response.data.IsSuccessful;
                                this.ResultMessage.Message = "‣ Failed to update Purchase Agreement number.";
                            }
                        });
                }
                else {
                    this.ResultMessage.IsSuccessful = false;
                    this.ResultMessage.Message = "‣ Please enter reference no first.";
                }
            },
            CheckEmptyTempLotTransactions: function (OrderRef) {
                if (this.OrderReference2 != "") {
                    axios.get('../../api/Administration/CheckEmptyTempLotTransactions?OrderRef=' + this.OrderReference2)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                this.ResultMessage.IsSuccessful = response.data.IsSuccessful;
                                this.ResultMessage.Message = "‣ Updated " + response.data.Count + " Purchase Agreement number successfully.";
                                this.ClearValues();
                            }
                            else {
                                this.ResultMessage.IsSuccessful = response.data.IsSuccessful;
                                this.ResultMessage.Message = response.data.Messages;
                            }
                        });
                }
                else {
                    this.ResultMessage.IsSuccessful = false;
                    this.ResultMessage.Message = "‣ Please enter reference no first.";
                }
            },
            ClearValues: function () {
                //this.ProjectCode = "BAC"
                this.PurchaseAgreementNumber = ""
                this.OrderReference1 = ""
                this.OrderReference2 = ""
                //$('#SalesDate').val('');
            },
        },
        mounted: function () {
            this.GetProjects();

            $('#SalesDate').datepicker({
                changeMonth: true,
                changeYear: true
            });

            $('.date').mask('00/00/0000');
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
                this.debouncedGetList();
            }
        },
        computed: {
        },
        created: function () {

            this.debouncedGetList = _.debounce(this.GetLotList, 500);

        }
    });
})