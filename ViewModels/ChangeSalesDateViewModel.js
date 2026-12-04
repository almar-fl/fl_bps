$(function () {
    var model = new Vue({
        el: '#changeSalesDateModel',
        data: {
            APIURLMap: mapAPI,
            APIURL: pscAPI,
            Projects: [],
            ProjectCode: 'BAC',
            SelectedProjectCode: '',
            PurchaseAgreementNumber: '',
            Message: '',
            ErrorModel: {
                ProjectCode: '',
                PurchaseAgreementNumber: '',
                SalesDate: '',
            },
            ResultMessage: {
                Message: '',
                IsSuccessful: false,
            }
        },
        methods: {
            GetProjects: function () {
                axios.get(this.APIURL + 'api/Reference/GetProjectsForMasterFile')
                    .then(response => {
                        console.log(response.data)
                        var projects = Enumerable.From(response.data)
                            .OrderBy(function (x) {
                                return x.Code;
                            })
                            .ToArray();

                        var mapItem = $.map(projects, function (item) {
                            return result = {
                                Text: item.Description,
                                Value: item.Code
                            };
                        });

                        this.Projects = mapItem;
                        console.log(this.Projects)
                    });
            },
            ChangeProject: function () {
                this.SelectedProjectCode = this.ProjectCode;
            },
            SaveSalesDate: function () {
                var isValid = true;
                if (this.SelectedProjectCode == "") {
                    this.ErrorModel.ProjectCode = "Project is required."
                    isValid = false;
                }
                else {
                    this.ErrorModel.ProjectCode = ""
                    isValid = true;
                }
                if (this.PurchaseAgreementNumber == "") {
                    this.ErrorModel.PurchaseAgreementNumber = "Purchase Agreement Number is required."
                    isValid = false;
                }
                else {
                    this.ErrorModel.PurchaseAgreementNumber = ""
                    isValid = true;
                }
                if ($('#SalesDate').val() == "") {
                    this.ErrorModel.SalesDate = "Preferred Sales Date is required."
                    isValid = false;
                }
                else {
                    this.ErrorModel.SalesDate = ""
                    isValid = true;
                }

                if (isValid) {
                    var param = {
                        ProjectCode: this.SelectedProjectCode,
                        PurchaseAgreementNumber : this.PurchaseAgreementNumber,
                        ContractDate : $('#SalesDate').val(),
                        DatePosted : $('#SalesDate').val(),
                        LastModifiedBy : "customer_portal"
                    };
                    axios.post('../../api/Administration/ChangeSalesDate', param)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                this.ResultMessage.IsSuccessful = response.data.IsSuccessful;
                                this.ResultMessage.Message = "Sales date was changed successfully.";
                                this.ClearValues();
                            }
                            else {
                                this.ResultMessage.IsSuccessful = response.data.IsSuccessful;
                                this.ResultMessage.Message = "Sales date was changed unsuccessfully.";
                            }
                        });
                }
            },
            ClearValues: function () {
                //this.ProjectCode = "BAC"
                this.PurchaseAgreementNumber = ""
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
        }
    });
})