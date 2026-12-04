$(function () {

    var model = new Vue({
        el: '#cusomterLocationModel',
        data: {
            APIURL: pscAPI,
            CustomerId: '',
            Username: '',
            FirstName: '',
            MiddleName: '',
            LastName: '',
            MobileNo: '',
            EmailAddress: '',
            DateOfBirth: '',
            CustomerPortalFirstName: '',
            CustomerPortalLastName: '',
            ErrorModel: {
                Username: '',
            },
            ResultMessage: {
                IsSuccessful: false,
                Message: ''
            },
            Projects: [],
            CustomerPortalAccounts: [],
            IsSearch: true,
            AgentLevels: [],
            IsAgent: false,
            AgentId: '',
            AgentLevel: '',

        },
        methods: {
            GetAgentLevels: function () {
                axios.get(this.APIURL + 'api/Reference/GetAgentLevelsForMasterFile')
                    .then(response => {
                        var projects = Enumerable.From(response.data)
                            .OrderBy(function (x) {
                                return x.Code;
                            })
                            .ToArray();

                        var mapItem = $.map(projects, function (item) {
                            return result = {
                                AgentLevelId: item.Id,
                                AgentLevelKey: item.Key,
                                ComposedId: item.ComposedId,
                                Text: item.Name,
                                Value: item.Code,
                            };
                        });

                        this.AgentLevels = mapItem;
                    });
            },
            ClearValues: function () {
                this.Username = '';
                this.IsSearch = true;

                this.ErrorModel = {
                    Username: '',
                    Message: ''
                };

                this.ResultMessage = {
                    IsSuccessful: false,
                    Message: ''
                }

                this.Projects = [];
            },
            ClearInfo: function () {
                this.FirstName = '';
                this.MiddleName = '';
                this.LastName = '';
                this.MobileNo = '';
                this.EmailAddress = '';
                this.DateOfBirth = $('#DateOfBirth').val('');
                this.Projects = [];
            },
            ClearCustomerPortalInfo: function () {
                this.CustomerPortalFirstName = '';
                this.CustomerPortalLastName = '';
                this.CustomerPortalAccounts = [];
            },
            ResetPassword: function () {
                axios.get('../../api/Administration/ResetPassword?id=' + this.CustomerId + '&email=' + this.EmailAddress)
                    .then(response => {

                        if (response.data.IsSuccessful) {
                            this.ResultMessage.IsSuccessful = true;
                            this.ResultMessage.Message = ["Customer's password has been reset successfully."];
                            $('#notify').slideDown();
                        }
                        else {
                            //this.IsSearch = true;
                            this.ResultMessage.IsSuccessful = false;
                            this.ResultMessage.Message = ["Customer's password reset failed."];
                            $('#notify').slideDown();

                        }
                    });
            },
            Save: function () {
                var selectedProjects = [];
                $.each(this.Projects, function (i, v) {
                    if (v.IsChecked) {
                        selectedProjects.push(v.Code);
                    }
                });

                var param = {
                    Username: this.Username,
                    ProjectCodes: selectedProjects.length > 0 ? selectedProjects.join(",") : ''
                };

                axios.post('../../api/Administration/SaveCustomerLocation', param)
                    .then(response => {
                        if (response.data.IsSuccessful) {
                            var linkAgentParam = {
                                Id: this.CustomerId,
                                IsAgent: this.IsAgent,
                                DefaultAgentID: this.AgentId,
                                AgentLevelCode: this.AgentLevel,
                            }
                            axios.post('../../api/Administration/LinkAgentEntry', linkAgentParam)
                                .then(response => {
                                    if (response.data.IsSuccessful) {
                                        //this.IsSearch = true;
                                        this.ResultMessage.IsSuccessful = true;
                                    }
                                    else {
                                        this.ResultMessage.IsSuccessful = false;
                                        this.ResultMessage.Message = response.data.Messages;
                                        $('#notify').slideDown();
                                    }
                                });

                            var params = {
                                Id: this.CustomerId,
                                FirstName: this.FirstName,
                                MiddleName: this.MiddleName,
                                LastName: this.LastName,
                                MobileNumber: this.MobileNo,
                                EmailAddress: this.EmailAddress,
                                Birthdate: $('#DateOfBirth').val(),
                            };

                            axios.post('../../api/Administration/SaveCustomerInformation', params)
                                .then(response => {
                                    if (response.data.IsSuccessful) {
                                        //this.IsSearch = true;
                                        this.ResultMessage.IsSuccessful = true;
                                        this.ResultMessage.Message = ["Customer's information and location was successfuly updated."];
                                        $('#notify').slideDown();
                                    }
                                    else {
                                        this.ResultMessage.IsSuccessful = false;
                                        this.ResultMessage.Message = response.data.Messages;
                                        $('#notify').slideDown();
                                    }
                                });
                        }
                    });

            },
            Search: function () {
                var result = true;
                var errorModel = this.ErrorModel;
                this.ClearInfo();

                if (!app.stringNotNullorEmpty(this.Username)) {
                    errorModel.Username = 'Username is required.';
                    result = false;
                } else {
                    errorModel.Username = '';
                }

                if (result) {
                    axios.get('../../api/Administration/GetCustomerFullInfoByUsername?username=' + this.Username)
                        .then(response => {

                            if (app.notNullOrUndefined(response.data)) {
                                this.IsSearch = false;

                                //USER
                                var user = response.data.User;
                                this.IsAgent = user.IsAgent;
                                this.AgentId = user.DefaultAgentID;
                                this.AgentLevel = user.AgentLevelCode;

                                if (!app.notNullOrUndefined(user.DefaultAgentID)) {
                                    this.AgentLevel = '';
                                }

                                //CUSTOMER
                                var customer = response.data.Customer;
                                this.CustomerId = customer.Id;
                                this.FirstName = customer.FirstName;
                                this.MiddleName = customer.MiddleName;
                                this.LastName = customer.LastName;
                                this.MobileNo = customer.MobileNumber;
                                this.EmailAddress = customer.EmailAddress;
                                $('#DateOfBirth').val(moment(customer.Birthdate).format('L'));


                                this.Projects = response.data.PMSProjects;
                            } else {
                                this.IsSearch = true;
                                this.ResultMessage.IsSuccessful = false;
                                this.ResultMessage.Message = ["Customer was not found in our records."];
                                $('#notify').slideDown();

                            }
                        });
                }

            },
            SearchCustomerPortalAccount: function () {
                axios.get('../../api/Administration/GetByFirstNameLastName?firstname=' + this.CustomerPortalFirstName + '&lastname=' + this.CustomerPortalLastName)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            var customers = [];

                            $.each(response.data, function (i, v) {
                                customers.push({
                                    Username: v.User.Username,
                                    FirstName: v.FirstName,
                                    MiddleName: v.MiddleName,
                                    LastName: v.LastName,
                                    MobileNumber: v.MobileNumber,
                                    EmailAddress: v.EmailAddress,
                                    Birthdate: moment(v.Birthdate).format('MM/DD/YYYY'),
                                });
                            });
                            console.log(customers)
                            this.CustomerPortalAccounts = customers;
                        }
                    });
            },

        },
        mounted: function () {
            this.GetAgentLevels();
            $('#DateOfBirth').datepicker({
                changeMonth: true,
                changeYear: true,
            });

            $('.date').mask('00/00/0000');
        }
    });


})