$(function () {

    var model = new Vue({
        el: '#appconfigModel',
        data: {
            Id: 0,
            Code: '',
            Name: '',
            Value: '',
            AppConfigList: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
            },         
        },
        methods: {
            GetAppConfig: function () {
                var model = this;

                axios.post('../../api/Administration/GetAppConfigListTable', model.TableFilterModel)
                    .then(response => {
                        this.AppConfigList = response.data.Data;
                        this.TableFilterModel.PageIndex = response.data.PageIndex;
                        this.TableFilterModel.TotalRows = response.data.TotalRows;
                    });
            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetAppConfig();
            },
            TableNextPage: function (val) {
                this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetAppConfig();
            },
            GetById: function (id) {
                axios.get('../../api/Administration/GetAppConfigById?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.Code = response.data.Code;
                            this.Name = response.data.Name;
                            this.Value = response.data.Name;
                            this.Id = response.data.Id;

                        }
                    });
            },
            AddNew: function () {
                $('#appconfig-modal').modal()
                this.Id = 0;
                this.Code = '';
                this.Name = '';
                this.Value = '';

            },
            Edit: function (id) {
                axios.get('../../api/Administration/GetAppConfigById?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.Code = response.data.Code;
                            this.Name = response.data.Name;
                            this.Id = response.data.Id;
                            this.Value = response.data.Value;
                            $('#appconfig-modal').modal()
                        }
                    });
            },
            Delete: function (id) {
                if (axios.get('../../api/Administration/GetAppConfigById?id=' + id)) {
                    alert('Deleted successfully')
                }
                else {
                    alert('Not successful')
                }
            },
            Save: function () {
                var param = {
                    Id: this.Id,
                    Code: this.Code,
                    Name: this.Name,
                    Value: this.Value
                };

                axios.post(param.Id == 0 ? '../../api/Administration/CreateAppConfig' : '../../api/Administration/UpdateAppConfig', param)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Application Configuration Saving Successful' : 'Application Configuration Saving Failed', response.data.Messages);
                        if (response.data.IsSuccessful) {
                            this.GetAppConfig();
                            this.ClearValues();
                        }
                    });
            },
            ClearValues: function () {
                this.Id = 0;
                this.Code = '';
                this.Name = '';
                this.Value = '';
                $('#appconfig-modal').modal('hide')
                
            }
        },
        mounted: function () {
            this.GetAppConfig()
        },
        watch: {
            'TableFilterModel.SearchTerm': function () {
                this.TableFilterModel.PageIndex = 0;
                this.debouncedGetList();
            },
            'TableFilterModel.NumberOfRows': function (val) {
                this.TableFilterModel.NumberOfRows = val;
                this.TableFilterModel.TotalRows = 0;

                this.GetAppConfig();
            }
        },
        created: function () {

            this.debouncedGetList = _.debounce(this.GetAppConfig, 500);

        }
    });

})