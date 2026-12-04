$(function () {
    var model = new Vue({
        el: '#verifyAccountModel',
        data: {
            //APIURL: 'http://localhost:51470/',
            APIURLMap: mapAPI,
            APIURL: pscAPI,
            Project: Project,
            ProspectId: ProspectId,
            MobileNo: MobileNo,
            Username: '',
            Password: '',
            ConfirmPassword: '',
            ErrorModel: {
                Username: '',
                Password: '',
                ConfirmPassword: '',
            },
            ResultMessage: {
                Messages: [],
                IsSuccessful: false
            },
            IsValidated: false,
        },
        methods: {
            Signup: function () {
                var IsValid = true;

                if (!app.stringNotNullorEmpty(this.Username)) {
                    IsValid = false;
                    this.ErrorModel.Username = 'Username is required.';
                }
                else {
                    this.ErrorModel.Username = '';
                }

                if (!app.stringNotNullorEmpty(this.ConfirmPassword)) {
                    IsValid = false;
                    this.ErrorModel.ConfirmPassword = 'Confirm Password is required.';
                }
                else {
                    this.ErrorModel.ConfirmPassword = '';
                }

                if (!app.stringNotNullorEmpty(this.Password)) {
                    IsValid = false;
                    this.ErrorModel.Password = 'Password is required.';
                }
                else if (this.Password != '' && this.Password.length < 8) {
                    IsValid = false;
                    this.ErrorModel.Password = 'Password must be atleast 8 characters long and with (1) uppercase letter and (1) number.';
                }
                else if (!CheckPassword(this.Password)) {
                    IsValid = false;
                    this.ErrorModel.Password = 'Password must contain at least (1) uppercase letter and (1) number.';
                }
                else if (this.Password != '' && this.ConfirmPassword != '' && this.Password != this.ConfirmPassword) {
                    IsValid = false;
                    this.ErrorModel.Password = 'Password and Confirm Password did not match.';
                    this.ErrorModel.ConfirmPassword = 'Password and Confirm Password did not match.';
                }
                else {
                    this.ErrorModel.Password = '';
                }

                var param = {
                    Project: this.Project,
                    ProspectId: this.ProspectId,
                    Username: this.Username,
                    Password: this.Password,
                    MobileNo: this.MobileNo,
                    IsFromSMSNotifier: true,
                };
                console.log(this.ProspectId)
                if (IsValid) {
                    axios.post('../../api/Transaction/CreateExistingCustomerWithNoRegisteredNumber', param)
                        .then(response => {
                            this.ResultMessage.Messages = response.data.Messages;
                            this.ResultMessage.IsSuccessful = response.data.IsSuccessful;

                            if (response.data.IsSuccessful) {
                                window.location.href = "/Public/RegistrationSuccess?username=" + this.Username;
                            }
                            else {
                                $('#notify-error').slideDown();
                            }
                        });
                }
            },
        },
        mounted: function () {
        },
        watch: {
        },
        created: function () {

        }
    });

})


function CheckPassword(val) {
    var pattern = /[A-Z].*\d|\d.*[A-Z]/;

    return pattern.test(val);
}