$(function () {

    var model = new Vue({
        el: '#projectClassificationModel',
        data: {
            APIURL: pscAPI,
            Id: 0,
            Name: '',
            ProjectCode: 'HO',
            LandOwnerIdKey: '',
            IsSingle: false,
            GoogleMapURL: '',
            List: [],
            Projects: [],
            LandOwners: []
        },
        methods: {
            GetProjects: function () {
                axios.get(this.APIURL + 'api/Reference/GetProjectsForMasterFile')
                    .then(response => {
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
                    });
            },
            GetLandOwners: function () {
                var projectCode = this.ProjectCode;
                if (!this.IsSingle) {
                    axios.get(this.APIURL + 'api/Reference/CP_GetLandOwners?projectCode=' + projectCode)
                        .then(response => {
                            var landOwners = Enumerable.From(response.data)
                                .OrderBy(function (x) {
                                    return x.Code;
                                })
                                .ToArray();

                            var mapItem = [];

                            if (app.notNullOrUndefined(landOwners) && landOwners.length > 0) {
                                mapItem = $.map(landOwners, function (item) {
                                    return result = {
                                        Text: item.Description,
                                        Value: item.Id + '_' + item.Key
                                    };
                                });
                            };

                            mapItem.unshift({ Text: 'Choose', Value: '' });

                            this.LandOwners = mapItem;
                        });
                } else {
                    this.LandOwners = [{ Text: 'Choose', Value: '' }];
                    this.LandOwnerIdKey = '';
                }

            },
            GetLandOwnersEdit: function (val, model) {
                var projectCode = model.ProjectCode;

                if (!this.IsSingle) {
                    axios.get(this.APIURL + 'api/Reference/CP_GetLandOwners?projectCode=' + projectCode)
                        .then(response => {
                            var projects = Enumerable.From(response.data)
                                .OrderBy(function (x) {
                                    return x.Code;
                                })
                                .ToArray();

                            var mapItem = [];

                            if (app.notNullOrUndefined(projects) && projects.length > 0) {
                                mapItem = $.map(projects, function (item) {
                                    return result = {
                                        Text: item.Description,
                                        Value: item.Id + '_' + item.Key
                                    };
                                });
                            };

                            mapItem.unshift({ Text: 'Choose', Value: '' });
                            model.LandOwnerIdKey = val;

                            model.LandOwners = mapItem;


                        });
                } else {
                    this.LandOwners = [{ Text: 'Choose', Value: '' }];
                    this.LandOwnerIdKey = '';
                }
            },
            GetList: function () {
                axios.get('../../api/Administration/GetListProjectClassification')
                    .then(response => {
                        (app.notNullOrUndefined(response.data))
                        this.List = response.data;
                    });
            },
            AddNew: function () {
                this.ClearValues(false);
                this.LandOwners = [{ Text: 'Choose', Value: '' }];
                this.GetProjects();
                $('#ProjectClassification-modal').modal();
            },
            Edit: function (id) {
                this.ClearValues();
                var model = this;

                //axios.all([
                //    model.GetProjects(),
                //    axios.get('../../api/Administration/GetProjectClassificationById?id=' + id),
                //])
                //    .then(axios.spread(function (projects, projectClassification) {
                //        var record = projectClassification.data;
                //        if (app.notNullOrUndefined(record)) {
                //            model.Id = record.Id;
                //            model.ProjectCode = record.ProjectCode;

                //            //model.GetLandOwnersEdit(record.LandOwnerIdKey, model)

                //            model.LandOwnerIdKey = record.LandOwnerIdKey;
                //            model.IsSingle = record.IsSingle;
                //            model.GoogleMapURL = record.GoogleMapURL;
                //            $('#ProjectClassification-modal').modal()
                //        }
                //    }));

                axios.get('../../api/Administration/GetProjectClassificationBy?id=' + id)
                    .then(response => {
                        var data = response.data;

                        if (app.notNullOrUndefined(data)) {
                            this.Projects = SetValues(data.Projects, true);
                            this.LandOwners = SetValues(data.LandOwners, false);
                            this.LandOwnerIdKey = data.LandOwnerIdKey;
                            this.Name = data.Name;
                            this.Id = data.Id;
                            this.ProjectCode = data.ProjectCode;
                            this.IsSingle = data.IsSingle;
                            this.GoogleMapURL = data.GoogleMapURL;
                            $('#ProjectClassification-modal').modal();
                        }

                    });

            },
            Delete: function (id) {
                if (axios.get('../../api/Administration/GetByHouserId?id=' + id)) {
                    alert('Deleted successfully')
                }
                else {
                    alert('Not successful')
                }
            },
            Save: function () {
                var param = {
                    Id: this.Id,
                    ProjectCode: this.ProjectCode,
                    LandOwnerIdKey: this.LandOwnerIdKey,
                    IsSingle: this.IsSingle,
                    GoogleMapURL: this.GoogleMapURL,
                    Name: this.Name
                };

                axios.post(param.Id == 0 ? '../../api/Administration/CreateProjectClassification' : '../../api/Administration/EditProjectClassification', param)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Project Classification User Saving Successful' : 'Project Classification Saving Failed', response.data.Messages);
                        if (response.data.IsSuccessful) {
                            this.GetList();
                            this.ClearValues(true);
                        }
                    });
            },
            ClearValues: function (isCloseModal) {
                this.Id = 0;
                this.ProjectCode = 'HO';
                this.LandOwnerIdKey = '';
                this.IsSingle = false;
                this.GoogleMapURL = '';
                this.Projects = [];
                this.LandOwners = [];
                this.Name = '';

                if (isCloseModal) {
                    $('#ProjectClassification-modal').modal('hide')
                }
            }
        },
        mounted: function () {
            this.GetList();
        },
        watch: {
            IsSingle: function (val) {
                if (val) {
                    this.LandOwnerIdKey = '';
                } else {
                    this.GetLandOwners();
                }
            },
            LandOwnerIdKey: function (val) {
                if (app.stringNotNullorEmpty(val)) {
                    this.IsSingle = false;
                } else {
                    this.IsSingle = true;
                }
            }
        }
    });


    function SetValues(list, isCoded) {
        var result = [];

        if (app.notNullOrUndefined(list) && list.length > 0) {

            var listData = Enumerable.From(list)
                .OrderBy(function (x) {
                    return x.Code;
                })
                .ToArray();

            var mapItem = [];
            if (isCoded) {
                var mapItem = $.map(listData, function (item) {
                    return result = {
                        Text: item.Description,
                        Value: item.Code
                    };
                });
            } else {
                mapItem = $.map(listData, function (item) {
                    return result = {
                        Text: item.Description,
                        Value: item.Id + '_' + item.Key
                    };
                });

                mapItem.unshift({ Text: 'Choose', Value: '' });
            }

            result = mapItem;
        }

        return result;

    }
})