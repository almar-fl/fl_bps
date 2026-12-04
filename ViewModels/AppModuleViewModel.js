$(function () {

    var model = new Vue({
        el: '#appmoduleModel',
        data: {
            Id: 0,
            Name: '',
            Description: '',
            Bindings: '',
            ParentMenuId: '',
            Path: '',
            List: [],
            AppModules: []
        },
        methods: {
            GetList: function () {
                axios.get('../../api/Administration/GetListAppModule')
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.List = response.data;
                        }
                    });
            },
            GetById: function (id) {
                axios.get('../../api/Administration/GetByAppModuleId?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.Name = response.data.Name;
                            this.Bindings = response.data.Bindings;
                            this.ParentMenuId = response.data.ParentMenuId;
                            this.Path = response.data.Path;
                            this.Id = response.data.Id;
                            this.Description = response.data.Description;

                        }
                    });
            },
            AddNew: function () {
                this.GetAppModule();
                this.Id = 0;
                this.Name = '';
                this.Bindings = '';
                this.ParentMenuId = '';
                this.Path = '';
                this.Description = '';
                $('#appmodule-modal').modal()
                

            },
            Edit: function (id) {
                axios.get('../../api/Administration/GetByAppModuleId?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.Name = response.data.Name;
                            this.Bindings = response.data.Bindings;
                            this.ParentMenuId = response.data.ParentMenuId;
                            this.Path = response.data.Path;
                            this.Id = response.data.Id;
                            this.Description = response.data.Description;

                            $('#appmodule-modal').modal()
                        }
                    });
            },
            Delete: function (id) {
                if (axios.get('../../api/Administration/GetByAppModuleId?id=' + id)) {
                    alert('Deleted successfully')
                }
                else {
                    alert('Not successful')
                }
            },
            Save: function () {
                var param = {
                    Id: this.Id,
                    Name: this.Name,
                    Bindings: this.Bindings,
                    ParentMenuId: this.ParentMenuId,
                    Path: this.Path,
                    Description: this.Description
                };

                axios.post(param.Id == 0 ? '../../api/Administration/CreateAppModule' : '../../api/Administration/EditAppModule', param)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Application Module Saving Successful' : 'Application Module Saving Failed', response.data.Messages);

                        if (response.data.IsSuccessful) {
                            this.GetList();
                            this.ClearValues();
                        }
                    });
            },
            ClearValues: function () {
                this.Id = 0;
                this.Name = '';
                this.Bindings = '';
                this.ParentMenuId = '';
                this.Path = '';
                this.Description = '';

                $('#appmodule-modal').modal('hide')

            },
            GetAppModule: function () {
                axios.get('../../api/Administration/GetListParentAppModule')
                    .then(response => {
                        (app.notNullOrUndefined(response.data))
                        var mapItem = $.map(response.data, function (item) {
                            return result = {
                                Text: item.Name,
                                Value: item.Id
                            };
                        });

                        if (mapItem.length > 0) {
                            mapItem.unshift({ Text: 'Choose', Value: '' });
                            this.AppModules = mapItem;
                        } else {
                            this.AppModules = [];
                        }

                    });
            }
        },
        mounted: function () {
            this.GetList();
            this.GetAppModule();
        }
    });

})