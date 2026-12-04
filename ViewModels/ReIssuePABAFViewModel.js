$(function () {
    var model = new Vue({
        el: '#ReIssuePABAFModel',
        data: {
            PurchaseAgreementNumber:'',
            FormType:'',
            PurchaseAgreementNumberList: [],
            Projects: [],
            ProjectCode: '',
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
                    });
            },
            ReIssuePABAF: function () {                
                window.location.replace("/HeadOffice/Administration/ReIssuePABAF?orderRef=" + this.PurchaseAgreementNumber);
                $('#loading-wrapper').fadeIn();
            },
            AddPANumber: function () {
                this.PurchaseAgreementNumberList.push({
                    ProjectCode: this.ProjectCode,
                    PurchaseAgreementNumber: '',
                    FormType: 'PA',
                });
            },
            DeletePANumber: function (index) {
                this.PurchaseAgreementNumberList.splice(index, 1);
                console.log(this.PurchaseAgreementNumberList);
            },
            SubmitPANumber: function () {
                var allFill = true;

                if (this.PurchaseAgreementNumberList.length == 0) {
                    appNotifier.Show('error', 'Request Form', ['No item added on the list.']);
                }
                else {
                    $.each(this.PurchaseAgreementNumberList, function (i, v) {
                        if (!app.stringNotNullorEmpty(v.PurchaseAgreementNumber)) {
                            allFill = false;
                        }
                    });

                    if (allFill == true) {
                        $.each(this.PurchaseAgreementNumberList, function (i, v) {
                            axios.get('../../api/Transaction/RequestForm?paNo=' + v.PurchaseAgreementNumber + '&type=' + v.FormType + '&projectCode=' + v.ProjectCode + '&userRole=Admin')
                                .then(response => {
                                    if (app.notNullOrUndefined(response.data)) {
                                        this.PurchaseAgreementNumberList = [];
                                        appNotifier.Show('success', 'Request Form', response.data.Messages);
                                    } else {
                                        appNotifier.Show('error', 'Request Form', response.data.Messages);
                                    }
                                });
                        });
                    }
                    else {
                        appNotifier.Show('error', 'Request Form', ['Please fill the missing Purchase Agreement Number on the list.']);
                    }
                }
            }
        },
        mounted: function () {
            this.GetFilters();
        }
    });

})