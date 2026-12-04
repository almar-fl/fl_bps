$(function () {
    var model = new Vue({
        el: '#loginModel',
        data: {
            //APIURL: 'http://localhost:51470/',
            //APIURL: 'http://192.168.8.22:8080/',
            APIURL: pscAPI,
            LogIn: {
                Username: '',
                Password: '',
                RememberMe: false,
                IsFirstLogIn: true
            },
            ExistingUser: {
                Email: '',
                PANo: '',
                Projects: [],
                Project: 'HO'
            },
            PersonalInfo: {
                FirstName: '',
                MiddleName: '',
                LastName: '',
                Province: undefined,
                TownCity: undefined,
                District: undefined,
                Barangay: undefined,
                Street: '',
                Nationality: undefined,
                BirthDate: '',
                Occupation: '',
                CivilStatus: undefined,
                Gender: undefined,
                EmailAddress: '',
                MobileNo: '',
                PostalAddressType: undefined,
            },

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

                        this.ExistingUser.Projects = mapItem;
                    });
            },
            FacebookLogin: function () {

            },
            Register: function () {
                window.location = "/Public/Register";
            },
            ShowLoginAlert: function () {
                $('#loginAlert').alert()
            },
            SignUp: function () {
                var email = this.ExistingUser.Email;
                var project = this.ExistingUser.Project;

                axios.get(this.APIURL + 'api/Reference/GetProspectByEmail?email=' + email + '&projectCode=' + project)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.PersonalInfo = response.data;
                        } else {
                            alert('User was not found in the database.')
                        }
                    });
            }
        },
        mounted: function () {

            var swiper = new Swiper('.swiper-container', {
                speed: 600,
                grabCursor: true,
                speed: 1500,                      
                autoplay: {                       
                    delay: 2000,
                },
                parallax: true,
                pagination: {
                    el: '.swiper-pagination',
                    clickable: true,
                },
                navigation: {
                    nextEl: '.swiper-button-next',
                    prevEl: '.swiper-button-prev',
                },
                loop: true,
            });
        },
        watch: {
            //setTimeout(function() {
            //    $("loginAlert").alert('close')
            //}, 2000);
        }
    });


    

})