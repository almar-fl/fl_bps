$(function () {

    var model = new Vue({
        el: '#intermentDashboardModel',
        data: {
            PSCAPIUrl: pscAPI,
            ProjectCodes: [],
            ProjectCode: '-',
            IntermentDashboard: {
                PendingBookingsCount: 0,
                OnlineBookingsCount: 0,
                OfficeBookingsCount: 0,
            }
        },
        methods: {
            GetProjectCodes: function () {
                axios.get('../../api/Administration/GetCustomerListReportFilter')
                    .then(response => {
                        var mapItemProjects = $.map(response.data.Projects, function (item) {
                            return result = {
                                Text: item,
                                Value: item
                            };
                        });

                        this.ProjectCode = response.data.Projects[0];
                        this.ProjectCodes = mapItemProjects;
                        this.GetIntermentDashboardData();
                    });
            },
            GetIntermentDashboardData: function () {
                axios.get('../../api/Administration/GetIntermentDashboardData?projectCode=' + this.ProjectCode)
                    .then(response => {
                        this.IntermentDashboard.PendingBookingsCount = response.data.PendingBookingsCount;
                        this.IntermentDashboard.OnlineBookingsCount = response.data.OnlineBookingsCount;
                        this.IntermentDashboard.OfficeBookingsCount = response.data.OfficeBookingsCount;
                    });
            },
            ChangeProject: function () {
                this.GetIntermentDashboardData();
            },
            AddNew: function () {
                this.ClearValues(false);
                this.GetPMSProjects();

                $('#houser-modal').modal()

            },
            GetPMSProjects: function () {
                axios.get(this.PSCAPIUrl + 'api/Reference/GetProjectsForMasterFile')
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.ProjectCodes = response.data;
                            //var list = [];
                            //$.each(response.data, function (i, v) {
                            //    if (v.Code != "-") {
                            //        list.push({
                            //            Code: v.Code,
                            //            Description: v.Description
                            //        })
                            //    }
                            //})
                        }
                    });
            },
            Edit: function (id) {
                axios.get('../../api/Administration/GetByHOUserId?id=' + id)
                    .then(response => {
                        var data = response.data;

                        if (app.notNullOrUndefined(data)) {
                            this.Id = data.Id;
                            this.FirstName = data.FirstName;
                            this.MiddleName = data.MiddleName;
                            this.LastName = data.LastName;
                            this.EmailAddress = data.EmailAddress;
                            this.Username = data.Username;
                            this.PasswordHash = data.PasswordHash;
                            this.IsActive = data.IsActive;
                            this.ProjectCodes = data.ProjectCodes;
                            this.ListProjects = data.ListProjects;
                            $('#houser-modal').modal()
                        }
                    });
            },
            SaveUserRole: function () {

                if (this.ValidateUserRole()) {
                    var param = {
                        UserRoles: this.UserRoles
                    };

                    axios.post('../../api/Administration/AddUserRole', param)
                        .then(response => {
                            appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'User Role Saving Successful' : 'User Role Saving Failed', response.data.Messages);
                            if (response.data.IsSuccessful) {
                                this.GetList();
                                this.ClearValues(true);
                                $('#userRole-modal').modal('hide')
                            }
                        });
                }

            },
        },
        mounted: function () {
            this.GetProjectCodes()
        }

    });

})