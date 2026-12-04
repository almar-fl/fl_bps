$(function () {

    var model = new Vue({
        el: '#houserModel',
        data: {
            PSCAPIUrl: pscAPI,
            Id: 0,
            FirstName: '',
            MiddleName: '',
            LastName: '',
            EmailAddress: '',
            Username: '',
            PasswordHash: '',
            IsActive: true,
            ProjectCodes: '',
            ListProjects: [],
            List: [],
            UserRole: {
                UserId: 0,
                RoleId: 0,
                IsMainRole: false
            },
            Roles: [],
            UserRoles: []
        },
        methods: {
            GetList: function () {
                axios.get('../../api/Administration/GetListHOUser')
                    .then(response => {
                        (app.notNullOrUndefined(response.data))
                        this.List = response.data;
                    });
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
                            var list = [];
                            $.each(response.data, function (i, v) {
                                if (v.Code != "-") {
                                    list.push({
                                        Code: v.Code,
                                        IsChecked: false
                                    })
                                }
                            })
                            this.ListProjects = list;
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
            GetUserRoles: function (userId) {
                axios.get('../../api/Administration/GetHOUserRole?userId=' + userId)
                    .then(response => {
                        var data = response.data;

                        if (app.notNullOrUndefined(data)) {
                            var user = data.User;

                            this.UserRole.UserId = data.UserId;
                            this.FirstName = user.FirstName;
                            this.MiddleName = user.MiddleName;
                            this.LastName = user.LastName;
                            this.UserRoles = user.UserRoles;

                            var items = $.map(data.Roles, function (item) {
                                return result = {
                                    Text: item.Name,
                                    Value: item.Id
                                };
                            });

                            if (items.length > 0) {
                                items.unshift({ Text: 'Choose', Value: 0 });
                                this.Roles = items;
                            } else {
                                this.Roles = [];
                            }

                            $('#userRole-modal').modal()
                        }
                    });
            },
            AddUserRole: function () {
                this.UserRoles.push({
                    Id: 0,
                    UserId: this.UserRole.UserId,
                    RoleId: 0,
                    IsMainRole: false
                });
            },
            SelectMainRole: function (item, event) {
                var isMainRole = item.IsMainRole;
                if (isMainRole) {
                    appNotifier.Show('error', 'Error', ['Cannot unselect main role. If you wish to change your main role, check the role you want as main.']);
                    event.preventDefault();
                } else {
                    $.each(this.UserRoles, function (i, v) {
                        v.IsMainRole = false;
                    });

                    item.IsMainRole = true;
                }
            },
            DeleteUserRole: function (index) {
                if (this.UserRoles.length ==1) {
                    appNotifier.Show('error', 'Error', ['Atleast 1 role is required.']);
                    return false;
                } else {
                    this.UserRoles.splice(index, 1);
                }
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
            ValidateUserRole: function () {
                var isValid = true;

                var mainRole = this.UserRoles.filter(function (x) {
                    return x.IsMainRole;
                });

                var blankAppModule = this.UserRoles.filter(function (x) {
                    return x.RoleId == 0;
                });

                var duplicate = app.findDuplicateArrayWithProperty(this.UserRoles, 'RoleId');


                if (!mainRole.length > 0) {
                    appNotifier.Show('error', 'Error', ['Must add atleast 1 Role and set 1 Main Role.']);
                    isValid = false;
                }

                if (blankAppModule.length > 0) {
                    appNotifier.Show('error', 'Error', ['Cannot leave a blank role. Either delete or select a role in the blank role.']);
                    isValid = false;
                }


                if (duplicate.length > 0) {
                    appNotifier.Show('error', 'Error', ['Duplicate role (' + duplicate[0].Role.Name + ') was found. Cannot add duplicate role.']);
                    isValid = false;
                }

                return isValid;
            },
            Delete: function (id) {
                axios.get('../../api/Administration/ResetPasswordHOUser?id=' + id)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'HO User Reset Password Successful' : 'HO User Reset Password Failed', response.data.Messages);
                        if (response.data.IsSuccessful) {
                        } else {
                        }
                    });
            },
            Save: function () {
                var selectedProjects = [];

                $.each(this.ListProjects, function (i, v) {
                    if (v.IsChecked) {
                        selectedProjects.push(v.Code);
                    }
                });

                var param = {
                    Id: this.Id,
                    FirstName: this.FirstName,
                    MiddleName: this.MiddleName,
                    LastName: this.LastName,
                    EmailAddress: this.EmailAddress,
                    Username: this.Username,
                    PasswordHash: this.PasswordHash,
                    IsActive: this.IsActive,
                    ProjectCodes: selectedProjects.length > 0 ? selectedProjects.join(",") : ''
                };

                axios.post(param.Id == 0 ? '../../api/Administration/CreateHOUser' : '../../api/Administration/EditHOUser', param)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'HO User Saving Successful' : 'HO User Saving Failed', response.data.Messages);
                        if (response.data.IsSuccessful) {
                            this.GetList();
                            this.ClearValues(true);
                        }
                    });
            },
            ClearValues: function (isCloseModal) {
                this.Id = 0;
                this.FirstName = '';
                this.MiddleName = '';
                this.LastName = '';
                this.EmailAddress = '';
                this.Username = '';
                this.PasswordHash = '';
                this.ProjectCodes = '';
                this.ListProjects = [];
                this.IsActive = true;

                this.UserRoles = [];
                this.Roles = [];

                if (isCloseModal) {
                    $('#houser-modal').modal('hide')
                }
            }
        },
        mounted: function () {
            this.GetList();
        }

    });



})