$(function () {

    var model = new Vue({
        el: '#scheduleSetupModel',
        data: {
            ProjectCode: '',
            Projects: [],
            IntermentScheduleSetup: {
                Id: 0,
                ProjectCode: '',
                Day: '',
                StartTime: '',
                EndTime: '',
                Remarks: '',
            },
            TableFilterModel: {
                Project: '',
                SearchTerm: undefined,
                NumberOfRows: 1000,
                PageIndex: 0,
                TotalRows: 0,
            },
            IntermentScheduleSetupList: [],
            Days: [],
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
                        this.TableFilterModel.Project = this.ProjectCode;
                        this.GetIntermentScheduleSetup();
                        this.GetDays();
                    });
            },
            ChangeProject: function () {
                this.TableFilterModel.Project = this.ProjectCode;
                this.GetIntermentScheduleSetup();
            },
            GetIntermentScheduleSetup: function () {
                var model = this;

                axios.post('../../api/Administration/GetIntermentScheduleSetupListTable', model.TableFilterModel)
                    .then(response => {
                        var timeSlot = [];
                        $.each(response.data.Data, function (i, v) {
                            timeSlot.push({
                                Id: v.Id,
                                ProjectCode: v.ProjectCode,
                                Day: v.Day,
                                StartTime: v.StartTime,
                                EndTime: v.EndTime,
                                TimeStart: v.StartTime.substring(0, 2),
                            });
                        });

                        const sortedTime = timeSlot.sort((a, b) => a.TimeStart- b.TimeStart);

                        this.IntermentScheduleSetupList = sortedTime;
                        this.TableFilterModel.PageIndex = response.data.PageIndex;
                        this.TableFilterModel.TotalRows = response.data.TotalRows;
                    });
            },
            GetDays: function () {
                axios.get('../../api/Administration/GetReferenceByReferenceType?referenceTypeCode=DAYS')
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {

                            const daysOfWeekOrder = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

                            const sortedDays = response.data.sort((a, b) => {
                                return daysOfWeekOrder.indexOf(a.Name) - daysOfWeekOrder.indexOf(b.Name);
                            });

                            this.Days = sortedDays;
                            this.IntermentScheduleSetup.Day = response.data[6].Code;
                        }
                    });
            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetIntermentScheduleSetup();
            },
            TableNextPage: function (val) {
                this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetIntermentScheduleSetup();
            },
            AddNew: function (dayCode) {
                this.IntermentScheduleSetup.Id = 0;
                
                this.IntermentScheduleSetup.Day = dayCode;
                this.IntermentScheduleSetup.ProjectCode = this.ProjectCode;

                this.IntermentScheduleSetup.StartTime = '';
                this.IntermentScheduleSetup.EndTime = '';

                $('#schedule-modal').modal()
            },
            Edit: function (id) {
                this.IntermentScheduleSetup.ProjectCode = this.ProjectCode;
                axios.get('../../api/Administration/GetIntermentScheduleSetupById?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.IntermentScheduleSetup.Id = response.data.Id;
                            this.IntermentScheduleSetup.ProjectCode = response.data.ProjectCode;
                            this.IntermentScheduleSetup.Day = response.data.Day;
                            this.IntermentScheduleSetup.StartTime = response.data.StartTime;
                            this.IntermentScheduleSetup.EndTime = response.data.EndTime;
                            $('#schedule-modal').modal()
                        }
                    });
            },
            Delete: function (id) {
                this.IntermentScheduleSetup.ProjectCode = this.ProjectCode;
                axios.get('../../api/Administration/DeleteIntermentScheduleSetup?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            alert('deleted');
                        }
                    });
            },
            Save: function () {
                var param = {
                    Id: this.IntermentScheduleSetup.Id,
                    ProjectCode: this.IntermentScheduleSetup.ProjectCode,
                    Day: this.IntermentScheduleSetup.Day,
                    StartTime: this.IntermentScheduleSetup.StartTime,
                    EndTime: this.IntermentScheduleSetup.EndTime,
                };

                axios.post(param.Id == 0 ? '../../api/Administration/CreateIntermentScheduleSetup' : '../../api/Administration/EditIntermentScheduleSetup', param)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Role Saving Successful' : 'Role Saving Failed', response.data.Messages);
                        if (response.data.IsSuccessful) {
                            this.GetIntermentScheduleSetup();
                            this.ClearValues();
                        }
                    });
            },
            ClearValues: function () {
                this.Day = '';
                this.StartTime = '';
                this.EndTime = '';
                $('#schedule-modal').modal('hide')
            },
        },
        mounted: function () {
            this.GetFilters();
        },
        watch: {
            'TableFilterModel.SearchTerm': function () {
                this.TableFilterModel.PageIndex = 0;
                this.debouncedGetList();
            },
            'TableFilterModel.NumberOfRows': function (val) {
                this.TableFilterModel.NumberOfRows = val;
                this.TableFilterModel.TotalRows = 0;

                this.GetIntermentScheduleSetup();
            }
        },
        created: function () {

            this.debouncedGetList = _.debounce(this.GetIntermentScheduleSetup, 500);

        }
    });

})