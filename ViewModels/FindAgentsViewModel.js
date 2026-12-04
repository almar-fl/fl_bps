$(function () {

    var model = new Vue({
        el: '#findAgentsModel',
        data: {
            APIURL: pscAPI,
            AllAgents: [],
            Projects: [],
            ProjectCode: '',
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
                Project: '',
            },
            AllAgents2: [],
            Projects2: [],
            ProjectCode2: '',
            TableFilterModel2: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
                Project: '',
            },  
        },
        methods: {
            ImportAgent: function (Id, CompositeKey, AgentId, SuperiorAgentId) {
                var param = {
                    Id: Id,
                    CompositeKey: CompositeKey,
                    CreatedBy: "customer_portal_admin",
                    OriginSite: this.TableFilterModel2.Project,
                    AgentId: AgentId,
                    SuperiorAgentId: (SuperiorAgentId == '' || SuperiorAgentId.includes(this.TableFilterModel2.Project)) ? null : SuperiorAgentId,
                    ToSite: this.TableFilterModel.Project,
                };
                console.log(param);
                axios.post(pscAPI + 'api/Reference/BPS_AgentImport', param)
                    .then(response => {
                        if (response.data.IsSuccess) {
                            appNotifier.Show('success', 'Import Agent', ['Agent has been imported successfully!']);
                        } else {
                            appNotifier.Show('error', 'Import Agent', ['Agent import failed. This agent is already imported.']);
                        }
                        this.GetAgentByProjectCode();
                    });
            },
            GetFilters: function () {
                axios.get('../../api/Administration/GetCustomerListReportFilter')
                    .then(response => {
                        var mapItemProjects = $.map(response.data.Projects, function (item) {
                            return result = {
                                Text: item,
                                Value: item
                            };
                        });

                        this.TableFilterModel.Project = response.data.Projects[0];
                        this.Projects = mapItemProjects;
                        this.GetAgentByProjectCode();
                    });
            },
            GetFilters2: function () {
                axios.get('../../api/Administration/GetCustomerListReportFilter')
                    .then(response => {
                        var mapItemProjects = $.map(response.data.Projects, function (item) {
                            return result = {
                                Text: item,
                                Value: item
                            };
                        });

                        this.TableFilterModel2.Project = response.data.Projects[0];
                        this.Projects2 = mapItemProjects;
                        this.GetAgentByProjectCode2();
                    });
            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetAgentByProjectCode();
            },
            TablePageClick2: function (val) {
                this.TableFilterModel2.PageIndex = val;
                this.GetAgentByProjectCode2();
            },
            TableNextPage: function (val) {
                this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetAgentByProjectCode();
            },
            TableNextPage2: function (val) {
                this.TableFilterModel2.PageIndex = this.TableFilterModel2.PageIndex + (val ? 1 : -1);
                this.GetAgentByProjectCode2();
            },
            ChangeProject: function () {
                this.GetAgentByProjectCode();
            },
            ChangeProject2: function () {
                this.GetAgentByProjectCode2();
            },
            GetAgentByProjectCode: function () {
                var model = this;

                axios.post('../../api/Administration/GetAgentListTableAsync', model.TableFilterModel)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.AllAgents = response.data.Data;
                            this.TableFilterModel.PageIndex = response.data.PageIndex;
                            this.TableFilterModel.TotalRows = response.data.TotalRows;
                        }
                    });
            },
            GetAgentByProjectCode2: function () {
                var model = this;
                axios.post('../../api/Administration/GetAgentListTableAsync2', model.TableFilterModel2)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.AllAgents2 = response.data.Data;
                            this.TableFilterModel2.PageIndex = response.data.PageIndex;
                            this.TableFilterModel2.TotalRows = response.data.TotalRows;
                        }
                    });
            },
            //GetAgentByProjectCode: function () {
            //    axios.get(pscAPI + '/api/Reference/GetAgentByProjectCode?&projectCode=' + this.ProjectCode)
            //        .then(response => {
            //            var SCList = [];
            //            $.each(response.data, function (i, v) {
            //                SCList.push({
            //                    Id: v.Id,
            //                    Key: v.Key,
            //                    ProjectCode: v.ProjectCode,
            //                    AgentId: v.AgentId,
            //                    FullName: v.FullName,
            //                });
            //                if (v.AgentLevelCode == "SC") {
            //                    SCList.push({
            //                        Id: v.Id,
            //                        Key: v.Key,
            //                        ProjectCode: v.ProjectCode,
            //                        AgentId: v.AgentId,
            //                        FullName: v.FullName,
            //                    });
            //                }
            //            });

            //            this.AllAgents = SCList;
            //        });
            //},

        },
        mounted: function () {
            this.GetFilters();
            this.GetFilters2();
        },
        watch: {
            'TableFilterModel.SearchTerm': function () {
                this.TableFilterModel.PageIndex = 0;
                this.debouncedGetList();
            },
            'TableFilterModel2.SearchTerm': function () {
                this.TableFilterModel2.PageIndex = 0;
                this.debouncedGetList2();
            },
            'TableFilterModel.NumberOfRows': function (val) {
                this.TableFilterModel.NumberOfRows = val;
                this.TableFilterModel.TotalRows = 0;

                this.GetAgentByProjectCode();
            },
            'TableFilterModel2.NumberOfRows': function (val) {
                this.TableFilterModel2.NumberOfRows = val;
                this.TableFilterModel2.TotalRows = 0;

                this.GetAgentByProjectCode2();
            }
        },
        created: function () {
            this.debouncedGetList = _.debounce(this.GetAgentByProjectCode, 500);
            this.debouncedGetList2 = _.debounce(this.GetAgentByProjectCode2, 500);

        }
    });


})