$(function () {
    var totalSteps = 5;
    var formData = new FormData();

    var model = new Vue({
        el: '#requestAppointmentModel',
        data: {
            APIURL: pscAPI,
            LocalURL: 'http://localhost:51470/',
            ContractDetails: {
                PANo: '',
                Lot: '',
                Project: '',
                ProjectDescription: '',
                TimeOfInterment: '',
                NameOfDeceased: '',
                Balance: 0,
                BalanceFormatted: '',
                Note: '',
                Age: 0,
                MarbleCharacter: '',
                MarbleMessage: '',
                AuthorizedPerson: '',
                MarbleEpitaph: '',
                MarbleDate: '',
                EpitaphImageURL: '../Content/Images/epitaph-icon-transparent.png',
                FuneralHomeName: '',
                FuneralHomeAddress: '',
                FuneralContactNo: '',
                EpitaphText: '',
            },
            ErrorModel: {
                DateMessage: '',
                TimeMessage: '',
                DeceasedNameMessage: '',
                DateOfBirthMessage: '',
                DateOfDeathMessage: '',
                IAcceptAndAgreeMessage: '',
                DateOfIntermentMessage: '',
                MarbleMessage: '',
                ContractMessage: '',
                DiscountIdMessage: '',
                Projects: '',
                IsStep1Valid: false,
                IsStep3Valid: false,
                IsStep4Valid: false,
            },
            HasAgreedToIntermentPolicy: false,
            IsSuccessful: false,
            ReferenceCode: '',
            AvailableTimes: [],
            Contracts: [],
            ContractList: [],
            IntermentFees: [],
            Epitaphs: [{ Text: 'In loving Memory', Value: 'IN_LOVING_MEMORY' }, { Text: 'Forever in our Hearts', Value: 'FOREVER_IN_OUR_HEARTS' }],
            MarbleCharacters: [{ Text: 'None', Value: 'epitaph-icon-transparent' }, { Text: 'Cross', Value: 'cross' }, { Text: 'Bible', Value: 'bible' }, { Text: 'Flower', Value: 'flower' }],
            TotalAmountServices: 0,
            FileAttachmentLabel: 'e.g PWD or Senior Citizen ID',
            ImagePreview: '../Content/Images/id-icon.png',
            HasImage: false,
            SelectedFees: [],
            DiscountAmount: 0,
            Projects: [],
        },
        methods: {
            GetProjects: function () {
                axios.get(pscAPI + 'api/Reference/GetProjectsForMasterFile')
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

                        this.Projects = projects;
                        console.log(response.data);
                    });
            },
            ChangeProject: function () {
                this.GetCustomerAccounts();
                //$("#contracts").val("Choose");
                this.ContractDetails.PANo = ''
                this.ContractDetails.Lot = '';
                this.ContractDetails.ProjectDescription = '';
                this.ContractDetails.BalanceFormatted = '';
            },
            ViewAppointment: function () {
                window.location.href = "/IntermentAppointment/";
            },
            GetCustomerAccounts: function () {
                var projectCode = $('#Project').val();

                var param = {
                    EmailAddress: userEmail,
                    ProjectCodes: projectCode
                };
                axios.post(this.APIURL + 'api/Reference/GetCustomerAccounts', param)
                    .then(response => {
                        var data = Enumerable.From(response.data).Where(function (x) {
                            var contractDate = moment(x.ContractDate);
                            return moment().diff(moment(contractDate), 'days') > daysRestriction;
                        }).ToArray();

                        this.Contracts = data;
                        var mapItem = $.map(data, function (item) {
                            return result = {
                                Text: item.PurchaseAgreementNumber,
                                Value: item.PurchaseAgreementNumber
                            };
                        });

                        if (mapItem.length > 0) {
                            mapItem.unshift({ Text: 'Choose', Value: '' });
                            this.ContractList = mapItem;
                        }
                        else if (mapItem.length == 0) {
                            mapItem.unshift({ Text: 'No contract found on this site', Value: '' });
                            this.ContractList = mapItem;
                        }
                        else {
                            this.ContractList = [];
                        }
                    });
            },
            GetAccountDetail: function () {
                var pa = $('#contracts').val();
                var details = this.ContractDetails;

                if (app.notNullOrUndefined(pa) && app.stringNotNullorEmpty(pa)) {
                    var contract = Enumerable.From(this.Contracts)
                        .First(function (x) {
                            return x.PurchaseAgreementNumber == pa;
                        });

                    var currentProject = details.Project;

                    details.PANo = contract.PurchaseAgreementNumber;
                    details.Lot = contract.LotDescription;
                    details.Project = contract.ProjectCode;
                    details.ProjectDescription = contract.SiteLocation;
                    details.BalanceFormatted = contract.BalanceFormatted;
                    details.Balance = contract.Balance;

                    if (currentProject != details.Project) {
                        this.GetIntermentFees(contract.ProjectCode);
                    }

                } else {
                    details.PANo = '';
                    details.Lot = '';
                    details.Project = '';
                    details.ProjectDescription = '';
                    details.BalanceFormatted = '';
                    details.Balance = 0;

                    this.IntermentFees = [];
                }
            },
            NextStep: function (step) {
                var errorModel = this.ErrorModel;
                var currentStep = step;
                step = step + 1;

                ValidateStep(step);

                if (step == 2 && !errorModel.IsStep1Valid) {
                    step = step - 1;
                }

                if (step == 3) {
                    //this.GetCustomerAccounts();
                }

                if (step == 4 && !errorModel.IsStep3Valid) {
                    step = step - 1;
                } else if (step == 4 && errorModel.IsStep3Valid) {
                    var fees = [];

                    $.each(this.IntermentFees, function (i, v) {
                        if (v.IsAvailed) {
                            var ctr = i + 1;

                            fees.push({
                                NameOfFee: v.NameOfFee,
                                Amount: v.Amount,
                                NameOfFeeDescription: (ctr.toString() + '. ') + v.NameOfFee,
                                AmountFormatted: app.formatNumber(v.Amount, 2)
                            });
                        }
                    });

                    this.SelectedFees = fees;

                    var discount = 0;
                    if (this.HasImage && fees.length > 0) {
                        discount = fees[0].Amount * (parseFloat(discountPercentage) / 100);
                    }
                    this.DiscountAmount = numeral(isNaN(discount) ? 0 : discount).format("0,0.00");
                    //this.ComputeDiscountAmount(fees);
                }

                for (var i = 1; i <= totalSteps; i++) {

                    if (i <= currentStep || i == step) {
                        $('#header' + i).removeClass().addClass('nav-item nav-link hover-none');
                        $('#label' + 1).removeClass().addClass('btn btn-outline-light btn-circle font-weight-bold hover-none');
                    }

                    $('#step' + i).removeClass().addClass('tab-pane fade');

                    //$('#header' + i).removeClass().addClass('nav-item nav-link font-weight-bolder');
                    //$('#step' + i).removeClass().addClass('tab-pane fade');
                }

                $('#header' + step).addClass('active');
                $('#step' + step).addClass('show active');
            },
            PreviousStep: function (step) {
                step = step - 1;
                for (var i = 1; i <= totalSteps; i++) {
                    if (i <= step) {
                        $('#header' + i).removeClass().addClass('nav-item nav-link hover-none');
                        $('#label' + 1).removeClass().addClass('btn btn-outline-light btn-circle font-weight-bold hover-none');
                    }
                    else {
                        $('#header' + i).removeClass().addClass('nav-item nav-inactive');
                    }
                    $('#step' + i).removeClass().addClass('tab-pane fade');
                }

                $('#header' + step).addClass('active');
                $('#step' + step).addClass('show active');


            },
            GetIntermentTime: function (date) {
                axios.get('../../api/Transaction/GetAvailableAppointmentTime?date=' + date)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.AvailableTimes = response.data;
                            if (response.data.length > 0) {
                                this.ContractDetails.TimeOfInterment = response.data[0];
                            }
                        }
                    });
            },
            GetIntermentFees: function (pc) {
                axios.get(this.APIURL + 'api/Reference/GetIntermentSetupsBy?projectCode=' + pc)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            var fees = [];
                            $.each(response.data, function (i, v) {
                                fees.push({
                                    NameOfFee: v.NameOfFee,
                                    Amount: v.Amount,
                                    IsAvailed: v.NameOfFee.toUpperCase() == 'INTERMENT FEE' ? true : false,
                                    IsDisabled: v.NameOfFee.toUpperCase() == 'INTERMENT FEE' ? true : false
                                });
                            });

                            this.IntermentFees = fees;

                            this.ComputeTotalServices(0);

                        } else {
                            this.IntermentFees = [];
                        }
                    });
            },
            ChangeEpitaphImage: function () {
                var selected = this.ContractDetails.MarbleCharacter;
                this.ContractDetails.EpitaphImageURL = '../Content/Images/' + selected + '.png';
            },
            ChangeEpitaphText: function () {
                var selected = this.ContractDetails.EpitaphText;
                var data = Enumerable.From(this.Epitaphs).First(function (x) {
                    return x.Value == selected;
                });
                this.ContractDetails.MarbleEpitaph = data.Text;
            },
            Save: function (paymentFrom) {
                var contractDetails = this.ContractDetails;

                formData.delete('intermentData');
                formData.delete('intermentFees');

                var param = {
                    PANo: contractDetails.PANo,
                    LotDescription: contractDetails.Lot,
                    NameOfDeceased: contractDetails.NameOfDeceased,
                    DateOfBirth: $('#dateOfBirth').val(),
                    DateOfDeath: $('#dateOfDeath').val(),
                    DateOfInterment: $('#dateOfInterment').val(),
                    Note: contractDetails.Note,
                    Gender: contractDetails.Gender,
                    DateOfAppointment: $('#appointmentDate').val(),
                    TimeOfAppointment: contractDetails.TimeOfInterment,
                    IsSeniorCitizen: contractDetails.Age >= 60 ? true : false,
                    //IntermentFees: model.IntermentFees,
                    ProjectDescription: contractDetails.ProjectDescription,
                    Balance: contractDetails.Balance,
                    MarbleCharacter: contractDetails.MarbleCharacter,
                    MarbleMessage: contractDetails.MarbleMessage,
                    AuthorizedPerson: contractDetails.AuthorizedPerson,
                    FuneralHomeName: contractDetails.FuneralHomeName,
                    FuneralHomeAddress: contractDetails.FuneralHomeAddress,
                    FuneralContactNo: contractDetails.FuneralContactNo,
                    EpitaphText: contractDetails.EpitaphText,
                    AuthorizedPerson: contractDetails.AuthorizedPerson,
                    ProjectCode: contractDetails.Project,
                    IsOnlinePayment: paymentFrom != 'office'
                };


                formData.append('intermentData', JSON.stringify(param));
                formData.append('intermentFees', JSON.stringify(this.SelectedFees));

                axios.post('../../api/Transaction/CreateIntermentAppointment', formData)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            if (response.data.IsSuccessful) {
                                if (!param.IsOnlinePayment) {
                                    this.IsSuccessful = true;
                                    this.ReferenceCode = response.data.Code;
                                    this.NextStep(4);
                                } else {
                                    var item = response.data;

                                    $('#merchantId').val(item.MerchantId);
                                    $('#amount').val(item.Amount);
                                    $('#orderRef').val(item.OrderRef);
                                    $('#currCode').val(item.CurrCode);
                                    $('#mpsMode').val(item.MPSMode);
                                    $('#successUrl').val(item.SuccessURL);
                                    $('#failUrl').val(item.FailURL);
                                    $('#cancelUrl').val(item.CancelURL);
                                    $('#payType').val(item.PayType);
                                    $('#lang').val(item.Language);
                                    $('#payMethod').val(item.PayMethod);
                                    $('#secureHash').val(item.SecureHash);

                                    this.$refs.form.submit();
                                }

                            } else {
                                appNotifier.Show('error', 'Appointment Creation Failed', response.data.Messages);
                            }
                        }
                    });
            },
            ComputeTotalServices: function (index) {
                var result = 0;

                $.each(this.IntermentFees, function (i, v) {
                    if (index == i && v.NameOfFee.toUpperCase() != 'INTERMENT FEE') {
                        v.IsAvailed = !v.IsAvailed;
                    };

                    if (v.IsAvailed) {
                        result += v.Amount;
                    }
                });

                this.TotalAmountServices = result;
            },
            UploadImage: function () {
                formData.delete('intermentDiscountImage');

                var fileAttachment = this.$refs.discountIdFile.files[0];
                var fileSize = fileAttachment.size / 1024 / 1024;

                if (app.notNullOrUndefined(fileAttachment)) {
                    this.ErrorModel.DiscountIdMessage = '';
                    this.ImagePreview = '../Content/Images/id-icon.png';
                    this.FileAttachmentLabel = 'e.g PWD or Senior Citizen ID';

                    if (fileAttachment.type.split('/')[0] != 'image') {
                        this.ErrorModel.DiscountIdMessage = 'Attached file is not in valid format. Please make sure you are attaching an image.';
                    }
                    else if (fileSize > 3) {
                        this.ErrorModel.DiscountIdMessage = 'Attached file is greater than 3 MB.';
                    }
                    else {
                        this.FileAttachmentLabel = fileAttachment.name;

                        var fileReader = new FileReader();
                        fileReader.addEventListener("load", function () {
                            this.HasImage = true;
                            this.ImagePreview = fileReader.result;
                        }.bind(this), false);

                        fileReader.readAsDataURL(fileAttachment);

                        formData.append('intermentDiscountImage', fileAttachment);

                    }
                }
            },
            RemoveImage: function () {
                formData.delete('intermentDiscountImage');

                this.ErrorModel.DiscountIdMessage = '';
                this.ImagePreview = '../Content/Images/id-icon.png';
                this.FileAttachmentLabel = 'e.g PWD or Senior Citizen ID';
                this.HasImage = false;
            },
            ComputeDiscountAmount: function (fees) {
                var configDiscountCode = 'DISCOUNT_PWD_SC';


                axios.get('../../api/Administration/GetAppConfigByCode?code=' + configDiscountCode)
                    .then(response => {
                        var discount = 0;
                        if (app.notNullOrUndefined(response.data)) {
                            if (this.HasImage && fees.length > 0) {
                                discount = fees[0].Amount * (parseFloat(response.data.Value) / 100);
                            }
                        }
                        this.DiscountAmount = numeral(isNaN(discount) ? 0 : discount).format("0,0.00");
                    });
            }
        },
        mounted: function () {
            this.GetProjects();
            var minYear = moment().add(-120, 'years').year();
            var maxYear = moment().year();
            var defaultDate = moment().add(1, 'days').format('L');

            $('#appointmentDate').datepicker({
                changeMonth: true,
                changeYear: true,
                yearRange: maxYear.toString() + ":" + maxYear.toString(),
                minDate: defaultDate,
                defaultDate: defaultDate
            });

            $('#dateOfBirth').datepicker({
                changeMonth: true,
                changeYear: true,
                yearRange: minYear.toString() + ":" + maxYear.toString(),
                maxDate: new Date,
                defaultDate: defaultDate
            });

            $('#dateOfDeath').datepicker({
                changeMonth: true,
                changeYear: true,
                yearRange: minYear.toString() + ":" + maxYear.toString(),
                maxDate: moment().format('L'),
                defaultDate: defaultDate
            });

            $('#dateOfInterment').datepicker({
                changeMonth: true,
                changeYear: true,
                yearRange: moment().year().toString() + ":" + moment().add(5, 'years').year().toString(),
                minDate: moment().add(7, 'days').format('L'),
                defaultDate: moment().add(7, 'days').format('L')
            });
        },
        computed: {
            TransactionSummaryTotal: function () {
                var result = 0;
                var totalServices = 0;
                var discount = 0;

                //totalServices = this.SelectedFees.reduce((total, item) => total + item.Amount, 0);

                discount = numeral(this.DiscountAmount).value();

                result = numeral(this.TransactionSummarySubTotal).value() - discount;

                result = numeral(result).format('0,0.00');

                return result;
            },
            TransactionSummarySubTotal: function () {
                var result = 0;
                var totalServices = 0;

                totalServices = this.SelectedFees.reduce((total, item) => total + item.Amount, 0);

                result = this.ContractDetails.Balance + totalServices;

                result = numeral(result).format('0,0.00');

                return result;
            }
        }
    });

    $('#appointmentDate').change(function () {
        var val = $(this).val();
        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val)) {
            model.GetIntermentTime(val);
        }
    })

    $('#dateOfBirth').change(function () {
        var val = $(this).val();
        var dateOfDeath = $('#dateOfDeath').val();


        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfDeath) && app.notNullOrUndefined(dateOfDeath)) {
            var age = moment(dateOfDeath).diff(moment(val), 'years');

            model.ContractDetails.MarbleDate = moment(val).format('LL') + ' - ' + moment(dateOfDeath).format('LL');
            model.ContractDetails.Age = age;
        } else {
            model.ContractDetails.Age = 0;
            model.ContractDetails.MarbleDate = '';
        }
    })

    $('#dateOfDeath').change(function () {
        var val = $(this).val();
        var dateOfBirth = $('#dateOfBirth').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfBirth) && app.notNullOrUndefined(dateOfBirth)) {
            var age = moment(val).diff(moment(dateOfBirth), 'years');

            model.ContractDetails.MarbleDate = moment(dateOfBirth).format('LL') + ' - ' + moment(val).format('LL');
            model.ContractDetails.Age = age;
        } else {
            model.ContractDetails.Age = 0;
            model.ContractDetails.MarbleDate = '';
        }
    })

    function ValidateStep(step) {
        var errorModel = model.ErrorModel;
        var contractDetails = model.ContractDetails;

        if (step == 2) {
            var isValid = true;
            if (!model.HasAgreedToIntermentPolicy) {
                errorModel.IAcceptAndAgreeMessage = 'You must accept and agree to our interment policy to continue.';
                isValid = false;
            } else {
                errorModel.IAcceptAndAgreeMessage = '';
            }

            errorModel.IsStep1Valid = isValid;
        }

        if (step == 4) {
            var validDate = moment().add(1, 'days').format('L');
            var appointmentDate = $('#appointmentDate').val();
            var dateOfBirth = $('#dateOfBirth').val();
            var dateOfDeath = $('#dateOfDeath').val();
            var dateOfInterment = $('#dateOfInterment').val();

            var isValid = true;


            if (model.Projects.length == 0 || !app.stringNotNullorEmpty(model.Projects)) {
                errorModel.Projects = 'Project is required.';
                isValid = false;
            } else {
                errorModel.Projects = '';
            }

            if (app.stringNotNullorEmpty(appointmentDate)) {
                if (moment(appointmentDate) < moment(validDate)) {
                    errorModel.DateMessage = 'Date of Appointment must greater than the date today.';
                    isValid = false;
                } else {
                    errorModel.DateMessage = '';
                }
            } else if (!app.stringNotNullorEmpty(appointmentDate)) {
                errorModel.DateMessage = 'Date of Appointment is required.';
                isValid = false;
            }

            if (model.AvailableTimes.length == 0 && app.stringNotNullorEmpty(appointmentDate)) {
                errorModel.TimeMessage = 'No more available time for the selected date.';
                isValid = false;
            } else {
                errorModel.TimeMessage = '';
            }

            if (model.Contracts.length == 0 || !app.stringNotNullorEmpty(contractDetails.PANo)) {
                errorModel.ContractMessage = 'Contract is required.';
                isValid = false;
            } else {
                errorModel.ContractMessage = '';
            }



            if (!app.stringNotNullorEmpty(contractDetails.NameOfDeceased)) {
                errorModel.DeceasedNameMessage = 'Name of deceased is required.';
                isValid = false;
            } else {
                errorModel.DeceasedNameMessage = '';
            }

            if (!app.stringNotNullorEmpty(dateOfBirth)) {
                errorModel.DateOfBirthMessage = 'Date of birth is required.';
                isValid = false;
            } else {
                errorModel.DateOfBirthMessage = '';
            }

            if (!app.stringNotNullorEmpty(dateOfDeath)) {
                errorModel.DateOfDeathMessage = 'Date of death is required.';
                isValid = false;
            } else {
                errorModel.DateOfDeathMessage = '';
            }

            if (!app.stringNotNullorEmpty(dateOfInterment)) {
                errorModel.DateOfIntermentMessage = 'Date of Interment is required.';
                isValid = false;
            } else {
                errorModel.DateOfIntermentMessage = '';
            }

            if (!app.stringNotNullorEmpty(contractDetails.MarbleMessage)) {
                errorModel.MarbleMessage = 'Marble message is required.';
                isValid = false;
            } else {
                errorModel.MarbleMessage = '';
            }

            errorModel.IsStep3Valid = isValid;
        }

        //if (step == 5) {
        //    var dateOfBirth = $('#dateOfBirth').val();
        //    var dateOfDeath = $('#dateOfDeath').val();
        //    var dateOfInterment = $('#dateOfInterment').val();

        //    var isValid = true;
        //    if (!app.stringNotNullorEmpty(contractDetails.NameOfDeceased)) {
        //        errorModel.DeceasedNameMessage = 'Name of deceased is required.';
        //        isValid = false;
        //    } else {
        //        errorModel.DeceasedNameMessage = '';
        //    }

        //    if (!app.stringNotNullorEmpty(dateOfBirth)) {
        //        errorModel.DateOfBirthMessage = 'Date of birth is required.';
        //        isValid = false;
        //    } else {
        //        errorModel.DateOfBirthMessage = '';
        //    }

        //    if (!app.stringNotNullorEmpty(dateOfDeath)) {
        //        errorModel.DateOfDeathMessage = 'Date of death is required.';
        //        isValid = false;
        //    } else {
        //        errorModel.DateOfDeathMessage = '';
        //    }

        //    if (!app.stringNotNullorEmpty(dateOfInterment)) {
        //        errorModel.DateOfIntermentMessage = 'Date of Interment is required.';
        //        isValid = false;
        //    } else {
        //        errorModel.DateOfIntermentMessage = '';
        //    }

        //    if (!app.stringNotNullorEmpty(contractDetails.MarbleMessage)) {
        //        errorModel.MarbleMessage = 'Marble message is required.';
        //        isValid = false;
        //    } else {
        //        errorModel.MarbleMessage = '';
        //    }

        //    errorModel.IsStep4Valid = isValid;
        //}
    }
})

$(document).on('click', 'a.scroll-top', function (e) {
    var $anchor = $(this);
    $('html, body').stop().animate({
        scrollTop: ($($anchor.attr('href')).offset().top)
    }, 0, 'easeInOutExpo');
    e.preventDefault();

});