$(function () {

    var model = new Vue({
        el: '#roleModel',
        data: {
            Id: 0,
            Code: '',
            Name: '',
            Description: '',
            IsActive: true,
            RoleAccess: {
                Id: 0,
                RoleId: 0,
                AppModuleId: 0,
                Bindings: '',
                AppModuleName: ''
            },
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
            },
            RoleList: [],
            List: [],
            List1: [],
            AppModules: [],
            ListAppModules: [],
            Bindings: []
        },
        methods: {
            GetRole: function () {
                var model = this;

                axios.post('../../api/Administration/GetRoleListTable', model.TableFilterModel)
                    .then(response => {
                        this.RoleList = response.data.Data;
                        this.TableFilterModel.PageIndex = response.data.PageIndex;
                        this.TableFilterModel.TotalRows = response.data.TotalRows;
                    });
            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetRole();
            },
            TableNextPage: function (val) {
                this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetRole();
            },
            GetList: function () {
                axios.get('../../api/Administration/GetListRole')
                    .then(response => {
                        (app.notNullOrUndefined(response.data))
                        this.List = response.data;
                    });
            },
            GetAppModule: function () {
                axios.get('../../api/Administration/GetListAppModule?isParentIncluded=false')
                    .then(response => {
                        (app.notNullOrUndefined(response.data))
                        this.ListAppModules = response.data;

                        var mapItem = $.map(response.data, function (item) {
                            return result = {
                                Text: item.Description,
                                Value: item.Id
                            };
                        });

                        if (mapItem.length > 0) {
                            mapItem.unshift({ Text: 'Choose', Value: 0 });
                            this.AppModules = mapItem;
                        } else {
                            this.AppModules = [];
                        }
                    });
            },
            GetListRoleAccess: function (id) {
                axios.get('../../api/Administration/GetAllByRoleId?id=' + id)
                    .then(response => {
                        (app.notNullOrUndefined(response.data))
                        this.List1 = response.data;
                    });
            },
            AddNew: function () {
                $('#role-modal').modal()
                this.Id = 0;
                this.Code = '';
                this.Name = '';
                this.Description = '';
                this.IsActive = true;
            },
            AddNewRoleAccess: function () {
                //this.RoleAccess.RoleId = this.Id;
                this.GetAppModule();
                this.RoleAccess.AppModuleId = 0;
                this.RoleAccess.Bindings = '';
                this.Bindings = [];
                $('#addroleaccess-modal').modal()
            },
            Edit: function (id) {
                axios.get('../../api/Administration/GetByRoleId?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.Id = response.data.Id;
                            this.Code = response.data.Code;
                            this.Name = response.data.Name;
                            this.Description = response.data.Description;
                            this.IsActive = response.data.IsActive;
                            $('#role-modal').modal()
                        }
                    });
            },
            EditRoleAccess: function (id) {
                this.RoleAccess.RoleId = id;

                axios.get('../../api/Administration/GetAllByRoleId?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.List1 = response.data;
                            $('#roleaccess-modal').modal()
                        }
                    });
            },
            EditRoleAccesses: function (id) {
                axios.get('../../api/Administration/GetByRoleAccessId?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.RoleAccess.Id = response.data.Id;
                            this.RoleAccess.RoleId = response.data.RoleId;
                            this.RoleAccess.AppModuleId = response.data.AppModuleId;
                            this.RoleAccess.Bindings = response.data.Bindings;
                            this.RoleAccess.AppModuleName = response.data.AppModule.Name;

                            var listAppModules = response.data.AppModule.Bindings.split(',');
                            var listBindings = response.data.Bindings.split(',');
                            var items = [];

                            $.each(listAppModules, function (i, v) {
                                items.push({
                                    IsSelected: listBindings.indexOf(v) > -1,
                                    Name: v
                                })
                            });

                            this.Bindings = items;
                            $('#addroleaccess-modal').modal()
                        }
                    });
            },
            DeleteRoleAccess: function (id) {
                var param = { Id: id };
                axios.post('../../api/Administration/DeleteRoleAccess', param)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Role Access Deletion Successful' : 'Role Access Deletion Failed', response.data.Messages);
                        if (response.data.IsSuccessful) {
                            this.GetListRoleAccess(this.RoleAccess.RoleId);
                            this.RoleAccessClearValues();
                        }
                    });
            },
            Save: function () {
                var param = {
                    Id: this.Id,
                    Code: this.Code,
                    Name: this.Name,
                    Description: this.Description,
                    IsActive: this.IsActive,
                };

                axios.post(param.Id == 0 ? '../../api/Administration/CreateRole' : '../../api/Administration/EditRole', param)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Role Saving Successful' : 'Role Saving Failed', response.data.Messages);
                        if (response.data.IsSuccessful) {
                            this.GetRole();
                            this.ClearValues();
                        }
                    });
            },
            SaveRoleAccess: function () {
                var param = this.RoleAccess;

                var selectedBindings = [];
                $.each(this.Bindings, function (i, v) {
                    if (v.IsSelected) {
                        selectedBindings.push(v.Name);
                    }
                });

                param.Bindings = selectedBindings.length > 0 ? selectedBindings.join(',') : '';

                axios.post(param.Id == 0 ? '../../api/Administration/CreateRoleAccess' : '../../api/Administration/EditRoleAccess', param)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Role Access Saving Successful' : 'Role Access Saving Failed', response.data.Messages);
                        if (response.data.IsSuccessful) {
                            this.GetListRoleAccess(this.RoleAccess.RoleId);
                            this.RoleAccessClearValues();
                        }
                    });
            },

            ClearValues: function () {
                this.Id = 0;
                this.Code = '';
                this.Name = '';
                this.Description = '';
                this.IsActive = 0;
                $('#role-modal').modal('hide')
                $('#roleaccess-modal').modal('hide')
                $('#addroleaccess-modal').modal('hide')
            },
            RoleAccessClearValues: function () {
                this.RoleAccess.AppModuleId = 0;
                this.RoleAccess.Bindings = '';
                this.Bindings = [];
                $('#addroleaccess-modal').modal('hide')
            },
            GetBindings: function () {
                var appModuleId = this.RoleAccess.AppModuleId;

                var bindings = this.ListAppModules.filter(function (x) {
                    return x.Id == appModuleId;
                });

                if (bindings.length > 0) {
                    var listBindings = bindings[0].Bindings.split(',');

                    var items = $.map(listBindings, function (item) {
                        return result = {
                            IsSelected: false,
                            Name: item
                        };
                    });

                    this.Bindings = items;


                } else {
                    this.Bindings = [];
                }
            }
        },
        mounted: function () {
            this.GetRole();
            //this.GetListRoleAccess();
            //this.GetAppModule();
        },
        watch: {
            'TableFilterModel.SearchTerm': function () {
                this.TableFilterModel.PageIndex = 0;
                this.debouncedGetList();
            },
            'TableFilterModel.NumberOfRows': function (val) {
                this.TableFilterModel.NumberOfRows = val;
                this.TableFilterModel.TotalRows = 0;

                this.GetRole();
            }
        },
        created: function () {

            this.debouncedGetList = _.debounce(this.GetRole, 500);

        }
    });

})