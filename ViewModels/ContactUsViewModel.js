$(function () {
    var model = new Vue({
        el: '#contactModel',
        data: {
            APIURLMap: mapAPI,
            APIURL: pscAPI,
            Projects: [],
            ContactUs: {
                Project: '',
                PurchaseAgreementNumber: '',
                HasCustomerPortal: '',
                Name: '',
                Username: '',
                Email: '',
                ContactNo: '',
                Message: ''
            },
            ErrorModel: {
                Project: '',
                PurchaseAgreementNumber: '',
                HasCustomerPortal: '',
                Username: '',
                Name: '',
                Email: '',
                ContactNo: '',
                Message: ''
            }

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
                        console.log(this.Projects)
                    });
            },
            SendInquiry: function () {
                var isValid = true;
                if (!app.stringNotNullorEmpty(this.ContactUs.PurchaseAgreementNumber)) {
                    this.ErrorModel.PurchaseAgreementNumber = 'Purchase Agreement Number field is required.';
                    isValid = false;
                }
                else {
                    this.ErrorModel.PurchaseAgreementNumber = '';
                }

                if (!app.stringNotNullorEmpty(this.ContactUs.HasCustomerPortal)) {
                    this.ErrorModel.HasCustomerPortal = 'Has a Customer Portal Account? field is required.';
                    isValid = false;
                }
                else {
                    this.ErrorModel.HasCustomerPortal = '';
                }

                if (!app.stringNotNullorEmpty(this.ContactUs.Username) && this.ContactUs.HasCustomerPortal == 'Yes') {
                    this.ErrorModel.Username = 'Username field is required.';
                    isValid = false;
                }
                else {
                    this.ErrorModel.Username = '';
                }

                if (!app.stringNotNullorEmpty(this.ContactUs.Name)) {
                    this.ErrorModel.Name = 'Full name field is required.';
                    isValid = false;
                }
                else {
                    this.ErrorModel.Name = '';
                }

                if (!app.stringNotNullorEmpty(this.ContactUs.Email)) {
                    this.ErrorModel.Email = 'Email Address field is required.';
                    isValid = false;
                }
                else {
                    this.ErrorModel.Email = '';
                }

                if (!app.stringNotNullorEmpty(this.ContactUs.ContactNo)) {
                    this.ErrorModel.ContactNo = 'Contact no field is required.';
                    isValid = false;
                }
                else {
                    this.ErrorModel.ContactNo = '';
                }

                if (!app.stringNotNullorEmpty(this.ContactUs.Message)) {
                    this.ErrorModel.Message = 'Message field is required.';
                    IsValid = false;
                }
                else {
                    this.ErrorModel.Message = '';
                }

                if (isValid) {
                    var param = {
                        Project: this.ContactUs.Project,
                        PurchaseAgreementNumber: this.ContactUs.Project+'-PA'+this.ContactUs.PurchaseAgreementNumber,
                        HasCustomerPortal: this.ContactUs.HasCustomerPortal,
                        Username: this.ContactUs.Username,
                        Name: this.ContactUs.Name,
                        Email: this.ContactUs.Email,
                        ContactNo: this.ContactUs.ContactNo,
                        Message: this.ContactUs.Message,
                    }

                    axios.post('../../api/Transaction/SendInquiry', param)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                $('#notify-success').slideDown();
                                this.ClearValues();
                                this.GetProjects();
                                this.ContactUs.Project = "BAC"
                                this.ContactUs.HasCustomerPortal = "No"
                            }
                            else {
                                $('#notify-error').slideDown();
                                this.ClearValues();
                            }
                        });
                }
            },
            validEmail: function (email) {
                var re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
                return re.test(email);
                console.log(re.test(email))
            },
            ClearValues: function () {
                this.ContactUs = {
                    Name: '',
                    Username: '',
                    Email: '',
                    ContactNo: '',
                    Message: ''
                };
            },
        },
        mounted: function () {
            this.GetProjects();
            this.ContactUs.Project = "BAC"
            this.ContactUs.HasCustomerPortal = "No"
        }
    });




})