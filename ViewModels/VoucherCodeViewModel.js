$(function () {

    var model = new Vue({
        el: '#voucherCodeModel',
        data: {
            APIURL: pscAPI,
            VoucherCodeList: [],
            PaymentPlans: [],
            Projects: [],
            ProjectCode: '',
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
                Project: 'BAC'
            },
            VoucherCodeParam: {
                Id: 0,
                ProjectCode: '',
                Code: '',
                Description: '',
                Phase: '',
                Sector: '',
                LotClass: '',
                DiscountAmount: 0,
                PaymentPlan: '',
                EffectivityDateFrom: '',
                EffectivityDateTo: '',
            }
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

                        this.ProjectCode = this.TableFilterModel.Project;
                        this.Projects = mapItemProjects;

                        this.GetVoucherCodes();
                    });
            },
            ChangeProject: function () {
                this.TableFilterModel.Project = this.ProjectCode;
                this.GetVoucherCodes();
            },
            GetPaymentPlan: function (ProjectCode) {
                axios.get(pscAPI + '/api/Reference/GetProjectPaymentPlansForOnline?ProjectCode=' + ProjectCode)
                    .then(response => {
                        var PaymentPlans = $.map(response.data, function (item) {
                            return result = {
                                IdKey: item.PaymentPlan.Id + "_" + item.PaymentPlan.Key,
                                Description: item.Code
                            };
                        });

                        this.PaymentPlans = PaymentPlans;
                    });
            },
            GetVoucherCodes: function () {
                var model = this;
                model.TableFilterModel.Project = model.ProjectCode;
                axios.post('../../api/Administration/GetVoucherCodeListTable', model.TableFilterModel)
                    .then(response => {
                        var VoucherCodeList = [];

                        $.each(response.data.Data, function (i, v) {
                            var selectedPaymentPlan = v.PaymentPlan;
                            var index = i;

                            axios.get('https://system.forestlakeparks.com:8081/api/Reference/GetProjectPaymentPlansForOnline?ProjectCode=' + v.ProjectCode)
                                .then(response => {
                                    $.each(response.data, function (i, v) {
                                        if (v.PaymentPlan.Id + "_" + v.PaymentPlan.Key == selectedPaymentPlan) {
                                            VoucherCodeList[index].PaymentPlan = v.Code;
                                        }
                                    });
                                });

                            VoucherCodeList.push({
                                Id: v.Id,
                                PaymentPlan: '',
                                ProjectCode: v.ProjectCode,
                                Code: v.Code,
                                Phase: v.Phase,
                                Sector: v.Sector,
                                LotClass: v.LotClass,
                                DiscountAmount: v.DiscountAmount,
                            });
                        });

                        //console.log(VoucherCodeList)
                        this.VoucherCodeList = VoucherCodeList;
                        this.TableFilterModel.PageIndex = response.data.PageIndex;
                        this.TableFilterModel.TotalRows = response.data.TotalRows;
                    });
            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetVoucherCodes();
            },
            TableNextPage: function (val) {
                this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetVoucherCodes();
            },
            GetList: function () {
                axios.get('../../api/Administration/GetListVoucherCode')
                    .then(response => {
                        (app.notNullOrUndefined(response.data))
                        this.List = response.data;
                    });
            },
            GetReferenceType: function () {
                axios.get('../../api/Administration/GetListReferenceType')
                    .then(response => {
                        (app.notNullOrUndefined(response.data))
                        this.ReferenceType = response.data;
                    });
            },
            AddNew: function () {
                this.GetPaymentPlan(this.TableFilterModel.Project);

                this.VoucherCodeParam.Id = 0;
                this.VoucherCodeParam.ProjectCode = this.TableFilterModel.Project;
                this.VoucherCodeParam.Code = '';
                this.VoucherCodeParam.Description = '';
                this.VoucherCodeParam.Phase = '';
                this.VoucherCodeParam.Sector = '';
                this.VoucherCodeParam.LotClass = '';
                this.VoucherCodeParam.DiscountAmount = '';
                this.VoucherCodeParam.PaymentPlan = '';
                $('#EffectivityDateFrom').val(moment().format('L'));
                $('#EffectivityDateTo').val(moment().format('L'));

                $('#vouchercode-modal').modal()

            },
            Edit: function (id) {
                axios.get('../../api/Administration/GetByIdVoucherCode?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.GetPaymentPlan(response.data.ProjectCode);

                            this.VoucherCodeParam.Id = response.data.Id;
                            this.VoucherCodeParam.ProjectCode = response.data.ProjectCode;
                            this.VoucherCodeParam.Code = response.data.Code;
                            this.VoucherCodeParam.Description = response.data.Description;
                            this.VoucherCodeParam.Phase = response.data.Phase;
                            this.VoucherCodeParam.Sector = response.data.Sector;
                            this.VoucherCodeParam.LotClass = response.data.LotClass;
                            this.VoucherCodeParam.DiscountAmount = response.data.DiscountAmount;
                            this.VoucherCodeParam.PaymentPlan = response.data.PaymentPlan;
                            $('#EffectivityDateFrom').val(moment(response.data.EffectivityDateFrom).format('L'));
                            $('#EffectivityDateTo').val(moment(response.data.EffectivityDateTo).format('L'));

                            $('#vouchercode-modal').modal();
                        }
                    });
            },
            Delete: function (id) {
                if (axios.get('../../api/Administration/GetByReferenceId?id=' + id)) {
                    alert('Deleted successfully')
                }
                else {
                    alert('Not successful')
                }
            },
            Save: function () {
                var param = {
                    Id: this.VoucherCodeParam.Id,
                    ProjectCode: this.VoucherCodeParam.ProjectCode,
                    Code: this.VoucherCodeParam.Code,
                    Description: this.VoucherCodeParam.Description,
                    Phase: this.VoucherCodeParam.Phase,
                    Sector: this.VoucherCodeParam.Sector,
                    LotClass: this.VoucherCodeParam.LotClass,
                    DiscountAmount: this.VoucherCodeParam.DiscountAmount,
                    PaymentPlan: this.VoucherCodeParam.PaymentPlan,
                    EffectivityDateFrom: $('#EffectivityDateFrom').val(),
                    EffectivityDateTo: $('#EffectivityDateTo').val(),
                };

                axios.post(param.Id == 0 ? '../../api/Administration/CreateVoucherCode' : '../../api/Administration/EditVoucherCode', param)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Reference Saving Successful' : 'Reference Saving Failed', response.data.Messages);
                        if (response.data.IsSuccessful) {
                            this.GetVoucherCodes();
                            this.ClearValues();
                        }
                    });
            },
            ClearValues: function () {
                this.VoucherCodeParam.Id = 0;
                this.VoucherCodeParam.ProjectCode = 'BAC';
                this.VoucherCodeParam.Code = '';
                this.VoucherCodeParam.Description = '';
                this.VoucherCodeParam.Phase = '';
                this.VoucherCodeParam.Sector = '';
                this.VoucherCodeParam.LotClass = '';
                this.VoucherCodeParam.DiscountAmount = '';
                this.VoucherCodeParam.PaymentPlan = '';
                $('#EffectivityDateFrom').val(moment().format('L'));
                $('#EffectivityDateTo').val(moment().format('L'));

                $('#vouchercode-modal').modal('hide')
            }
        },
        mounted: function () {
            this.GetFilters();

            $('#EffectivityDateFrom, #EffectivityDateTo').datepicker({
                changeMonth: true,
                changeYear: true
            });
            $('#EffectivityDateFrom, #EffectivityDateTo').val(moment().format('L'))
            $('.date').mask('00/00/0000');
        },
        watch: {
            'TableFilterModel.SearchTerm': function () {
                this.TableFilterModel.PageIndex = 0;
                this.debouncedGetList();
            },
            'TableFilterModel.NumberOfRows': function (val) {
                this.TableFilterModel.NumberOfRows = val;
                this.TableFilterModel.TotalRows = 0;

                this.GetVoucherCodes();
            }
        },
        created: function () {

            this.debouncedGetList = _.debounce(this.GetVoucherCodes, 500);

        }
    });

})