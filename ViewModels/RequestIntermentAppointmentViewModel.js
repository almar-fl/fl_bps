$(function () {

    var totalSteps = 5;
    var formData = new FormData();

    var model = new Vue({
        el: '#intermentRequestAppointment',
        data: {
            APIURL: pscAPI,
            LocalURL: 'http://localhost:51470/',
            ContractDetails: {
                ContractId: '',
                ContractKey: '',
                PANo: '',
                Lot: '',
                Project: '',
                ProjectDescription: '',
                TimeOfInterment: '',
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                Balance: 0,
                BalanceFormatted: '',
                PaymentStatus: '',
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
                IsPartialPayment: false,
                PartialPayment: 0,
                SelectedBodyType: '',
                MainIntermentBodyType: '',
                Rider: '',
                TimeOfAppointment: '',
                EndTimeOfAppointment: '',
                TypeOfDay: '',
            },
            ErrorModel: {
                DateMessage: '',
                TimeMessage: '',
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirthMessage: '',
                DateOfDeathMessage: '',
                IAcceptAndAgreeMessage: '',
                DateOfIntermentMessage: '',
                MarbleMessage: '',
                ContractMessage: '',
                DiscountIdMessage: '',
                Projects: '',
                SelectedTimeSlot: '',
                IntermentType: '',
                EpitaphText: '',
                MarbleCharacter: '',
                MarbleMessage: '',
                PartialPayment: '',
                MainIntermentBodyType: '',
                Rider: '',
                IsStep1Valid: false,
                IsStep2Valid: false,
                IsStep3Valid: false,
                IsStep4Valid: false,
                IsStep4Valid: false,
            },
            HasAgreedToIntermentPolicy: false,
            IsSuccessful: false,
            ReferenceCode: '',
            AvailableTimes: [],
            Contracts: [],
            ContractList: [],
            ContractIdKey: '',
            IntermentDetails: [],
            SecondIntermentDetails: [],
            IntermentFees: [],
            SelectedFees: [],
            Epitaphs: [
                { Text: "Your memories will remain in our hearts", Value: "Your memories will remain in our hearts" }, 
                { Text: "Your light will shine forever", Value: "Your light will shine forever" },
                { Text: "Ours for awhile; God's forever", Value: "Ours for awhile; God's forever" },
                { Text: "The Lord have you in His divine keeping", Value: "The Lord have you in His divine keeping" },
            ],
            Inscription: [
                { Text: "In Loving Memory", Value: "In Loving Memory" }, 
                { Text: "Rest In Peace", Value: "Rest In Peace" },
                { Text: "Forever In Our Hearts", Value: "Forever In Our Hearts" },
                { Text: "With Love And Prayers", Value: "With Love And Prayers" },
            ],
            MarbleCharacters: [
                { Text: 'None', Value: 'epitaph-icon-transparent' },
                { Text: 'Cross', Value: 'cross' },
                { Text: 'Bible', Value: 'bible' },
                { Text: 'Flower', Value: 'flower' }
            ],
            TotalAmountServices: 0,
            FileAttachmentLabel: 'e.g PWD or Senior Citizen ID',
            ImagePreview: '../Content/Images/id-icon.png',
            HasImage: false,
            DiscountAmount: 0,
            Projects: [],
            Project: '',
            CurrentStep: 1,
            CurrentProgress: 20,
            HasFirstInterment: false,
            HasSecondInterment: false,
            SelectedIntermentDetails: [],
            Province: '',
            Town: '',
            IsStep1Done: true,
            IsStep2Done: false,
            IsStep3Done: false,
            IsStep4Done: false,
            IsStep5Done: false,
            IntermentBookings: [],
            IntermentBookingName: '',
            IntermentBookingDate: '',
            IntermentBookingStart: '',
            IntermentBookingEnd: '',
            ContactUs: {
                FirstName: FirstName,
                MiddleName: MiddleName,
                LastName: LastName,
                MobileNumber: userEmail,
                EmailAddress: userMobile,
                Message: '',
            },
            ContactUsErrorModel: {
                FirstName: '',
                MiddleName: '',
                LastName: '',
                MobileNumber: '',
                EmailAddress: '',
                Message: '',
            },
            TimeSlot: {
                Id: '',
                ProjectCode: '',
                StartTime: '',
                EndTime: '',
            },
            TimeSlot: [],
            SelectedDate: '',
            SelectedTimeSlot: '',
            IntermentType: '',
            HasFirstDeceased: false,
            IntermentAppointmentDetails: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            IntermentAppointmentDetailsErrorModel: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            HasSecondDeceased: false,
            IntermentAppointmentDetails2: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            IntermentAppointmentDetails2ErrorModel: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            HasThirdDeceased: false,
            IntermentAppointmentDetails3: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            IntermentAppointmentDetails3ErrorModel: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            HasFourthDeceased: false,
            IntermentAppointmentDetails4: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            IntermentAppointmentDetails4ErrorModel: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            HasFifthDeceased: false,
            IntermentAppointmentDetails5: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            IntermentAppointmentDetails5ErrorModel: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            HasSixthDeceased: false,
            IntermentAppointmentDetails6: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            IntermentAppointmentDetails6ErrorModel: {
                DeceasedFirstName: '',
                DeceasedMiddleName: '',
                DeceasedLastName: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            BookingSummary:{
                Project: '',
                SelectedTimeSlot: '',
                IntermentType: '',
                IntermentBodyType: '',
                IntermentBodyType2: '',
            },
            DeceasedCount: 0,
            Today: '',
            CurrentMonth: moment().add(3, 'days').format('YYYY-MM-DD'),
            HasStandardInterment: false,
            HasPremiumInterment: false,
            PickedDay: '',
            ReservationFee: [],
            LotBalance: [],
            AdditionalFees: [],
            VatRate: 0.12, // Assuming a VAT rate of 12%
            ScPwdDiscountRate: 0.20, // Assuming a 20% discount for SC/PWD
            LastClickedDay: '',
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

                        var projectList = [];
                        const userProjectCodes = userPC.split(',');
                        $.each(projects, function (i, value) {
                            $.each(userProjectCodes, function (i, v) {
                                if (v == value.Code) {
                                    projectList.push({
                                        Code: value.Code,
                                        Description: value.Description
                                    });
                                }
                            });
                        });

                        this.Projects = projectList;
                    });
            },
            GetAppointmentByProjectCode: function () {
                var selectedDate = moment(this.CurrentMonth).format('L');
                axios.get('../../api/Transaction/GetAppointmentByProjectCodeMonth?projectCode=' + this.Project + '&currentMonth=' + selectedDate)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            var bookings = [];
                            $.each(response.data, function (i, v) {
                                //Start Time
                                const startDate = moment(v.DateOfInterment, "YYYY-MM-DD HH:mm:ss");
                                const startTime = moment(v.TimeOfAppointment, "h:mm A");

                                const startCombinedDateTime = moment(startDate).set({
                                    hour: moment(startTime, 'h:mma').hour(),
                                    minute: moment(startTime, 'h:mma').minute()
                                });

                                //End Time
                                const endDate = moment(v.DateOfInterment, "YYYY-MM-DD HH:mm:ss");
                                const endTime = moment(v.EndTimeOfAppointment, "h:mm A");

                                const endCombinedDateTime = moment(endDate).set({
                                    hour: moment(endTime, 'h:mma').hour(),
                                    minute: moment(endTime, 'h:mma').minute()
                                });

                                bookings.push({
                                    title: moment(v.TimeOfAppointment, 'HH:mm').format('hh:mm A') + " - " + moment(v.EndTimeOfAppointment, 'HH:mm').format('hh:mm A'),
                                    start: startCombinedDateTime.format('YYYY-MM-DD HH:mm:ss'),
                                    end: endCombinedDateTime.format("YYYY-MM-DD HH:mm:ss"),
                                    description: moment(v.TimeOfAppointment, 'HH:mm').format('hh:mm A') + " - " + moment(v.EndTimeOfAppointment, 'HH:mm').format('hh:mm A'),
                                    status: v.Status.Code
                                });
                            });
                            this.IntermentBookings = bookings;
                        }
                    });
            },
            RenderCalendar: function () {
                var model = this;
                var threeDaysFromNow = moment().add(3, 'days');
                var nextYear = moment().add(1, 'years');;

                const calendarEl = document.getElementById('calendar');
                const calendar = new FullCalendar.Calendar(calendarEl, {
                    initialView: 'dayGridMonth',
                    events: this.IntermentBookings,
                    eventContent: function (arg) {
                        let color;
                        switch (arg.event.extendedProps.status) {
                            case 'INTERMENT_STATUS_PENDING':
                                color = '#fbc658';
                                break;
                            case 'INTERMENT_STATUS_COMPLETED':
                                color = '#66615B';
                                break;
                            case 'INTERMENT_STATUS_APPROVED':
                                color = '#51cbce';
                                break;
                            case 'INTERMENT_STATUS_DONE':
                                color = '#6bd098';
                                break;
                            case 'INTERMENT_STATUS_CANCELLED':
                                color = '#ef8157';
                                break;
                        }
                        return { html: `<div style="background-color: ${color}; color: white; font-size: 10px; width: 100%; padding: 3px; border-radius: 100px; text-align: center">${arg.event.title}</div>` };
                    },
                    editable: false,
                    validRange: {
                        start: threeDaysFromNow.format('YYYY-MM-DD'),
                        end: nextYear.format('YYYY-MM-DD')
                    },
                    dateClick: function (info) {
                        if (this.LastClickedDay) {
                            this.LastClickedDay.classList.remove('clicked-day');
                        }

                        info.dayEl.classList.add('clicked-day');

                        this.LastClickedDay = info.dayEl;

                        model.PickedDay = "DAYS_" + moment(info.dateStr).format('dddd').toString().toUpperCase();
                        $("#SelectedDate").val(info.dateStr);
                        document.getElementById("TriggerTimeSlotFunction").click();
                        model.GetIntermentTimeSlot()
                    },
                    eventDidMount: function (info) {

                        // Adding IDs to the buttons after the calendar is rendered
                        const prevButton = document.querySelector('.fc-prev-button');
                        const nextButton = document.querySelector('.fc-next-button');

                        // Assign IDs to the buttons
                        if (prevButton) {
                            prevButton.id = 'PreviousButton'; // Set ID for Previous button
                        }
                        if (nextButton) {
                            nextButton.id = 'NextButton'; // Set ID for Next button
                        }
                        var tooltip = new bootstrap.Tooltip(info.el, {
                            title: info.event.extendedProps.description,
                            html: true,
                            placement: 'top',
                            trigger: 'hover',
                            container: 'body'
                        });
                    },
                    eventClick: function (info) {
                        //console.log(info);
                        //console.log(info.event.start);
                        //console.log(info.event.end);
                        //console.log(info.event.title);
                    },
                    headerToolbar: {
                        left: 'title',
                        right: 'prev,next',
                    }
                });
                calendar.render();
                calendar.updateSize();

                // Always enable Previous and Next buttons
                const enableButtons = () => {
                    $('#PreviousButton').prop('disabled', false); // Ensure buttons are not disabled
                    $('#PreviousButton').removeClass('fc-button-disabled'); // Remove disabled class if it exists
                };

                // Attach event listeners to manage custom functionality
                $('#PreviousButton').on('click', function (event) {
                    event.preventDefault(); // Prevent default navigation
                    enableButtons(); // Ensure buttons are enabled
                });

                // Enable buttons when the calendar is rendered
                enableButtons();

                if (moment(this.CurrentMonth).format('MMMM YYYY') == moment().format('MMMM YYYY')) {
                    $(".fc-prev-button").addClass("previous-disabled");
                    $(".fc-prev-button").prop("disabled", true); // Element(s) are now enabled.
                }
                else {
                    $(".fc-prev-button").removeClass("previous-disabled");
                    $(".fc-prev-button").prop("disabled", false); // Element(s) are now enabled.
                }
            },
            GetAppointmentByProjectCodeMonth: function (direction) {
                var model = this;
                if (direction == "next") {
                    this.CurrentMonth = moment(this.CurrentMonth).format('YYYY-MM-DD');
                    this.CurrentMonth = moment(this.CurrentMonth).add(1, 'months').format('YYYY-MM-DD');
                }
                else {
                    this.CurrentMonth = moment(this.CurrentMonth).format('YYYY-MM-DD');
                    this.CurrentMonth = moment(this.CurrentMonth).subtract(1, 'months').format('YYYY-MM-DD');
                }

                var selectedDate = moment(this.CurrentMonth).format('L');
                axios.get('../../api/Transaction/GetAppointmentByProjectCodeMonth?projectCode=' + this.Project + '&currentMonth=' + selectedDate)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            var bookings = [];
                            $.each(response.data, function (i, v) {
                                //Start Time
                                const startDate = moment(v.DateOfInterment, "YYYY-MM-DD HH:mm:ss");
                                const startTime = moment(v.TimeOfAppointment, "h:mm A");

                                const startCombinedDateTime = moment(startDate).set({
                                    hour: moment(startTime, 'h:mma').hour(),
                                    minute: moment(startTime, 'h:mma').minute()
                                });

                                //End Time
                                const endDate = moment(v.DateOfInterment, "YYYY-MM-DD HH:mm:ss");
                                const endTime = moment(v.EndTimeOfAppointment, "h:mm A");

                                const endCombinedDateTime = moment(endDate).set({
                                    hour: moment(endTime, 'h:mma').hour(),
                                    minute: moment(endTime, 'h:mma').minute()
                                });

                                bookings.push({
                                    id: v.Id,
                                    title: moment(v.TimeOfAppointment, 'HH:mm').format('hh:mm A') + " - " + moment(v.EndTimeOfAppointment, 'HH:mm').format('hh:mm A'),
                                    start: startCombinedDateTime.format('YYYY-MM-DD HH:mm:ss'),
                                    end: endCombinedDateTime.format("YYYY-MM-DD HH:mm:ss"),
                                    description: moment(v.TimeOfAppointment, 'HH:mm').format('hh:mm A') + " - " + moment(v.EndTimeOfAppointment, 'HH:mm').format('hh:mm A'),
                                    status: v.Status.Code
                                });
                            });

                            this.IntermentBookings = bookings;

                            var threeDaysFromNow = moment().add(3, 'days');
                            var nextYear = moment().add(1, 'years');

                            const calendarEl = document.getElementById('calendar');
                            const calendar = new FullCalendar.Calendar(calendarEl, {
                                initialView: 'dayGridMonth',
                                initialDate: this.CurrentMonth,
                                events: this.IntermentBookings,
                                eventContent: function (arg) {
                                    let color;
                                    switch (arg.event.extendedProps.status) {
                                        case 'INTERMENT_STATUS_PENDING':
                                            color = '#fbc658';
                                            break;
                                        case 'INTERMENT_STATUS_COMPLETED':
                                            color = '#66615B';
                                            break;
                                        case 'INTERMENT_STATUS_APPROVED':
                                            color = '#51cbce';
                                            break;
                                        case 'INTERMENT_STATUS_DONE':
                                            color = '#6bd098';
                                            break;
                                        case 'INTERMENT_STATUS_CANCELLED':
                                            color = '#ef8157';
                                            break;
                                    }
                                    return { html: `<div style="background-color: ${color}; color: white; font-size: 10px; width: 100%; padding: 3px; border-radius: 100px; text-align: center">${arg.event.title}</div>` };
                                },
                                editable: false,
                                validRange: {
                                    start: threeDaysFromNow.format('YYYY-MM-DD'),
                                    end: nextYear.format('YYYY-MM-DD')
                                },
                                dateClick: function (info) {
                                    if (this.LastClickedDay) {
                                        this.LastClickedDay.classList.remove('clicked-day');
                                    }

                                    info.dayEl.classList.add('clicked-day');

                                    this.LastClickedDay = info.dayEl;

                                    model.PickedDay = "DAYS_" + moment(info.dateStr).format('dddd').toString().toUpperCase();
                                    model.PickedDay = "DAYS_" + moment(info.dateStr).format('dddd').toString().toUpperCase();
                                    $("#SelectedDate").val(info.dateStr);
                                    document.getElementById("TriggerTimeSlotFunction").click();
                                    model.GetIntermentTimeSlot()
                                },
                                eventDidMount: function (info) {
                                    // Adding IDs to the buttons after the calendar is rendered
                                    const prevButton = document.querySelector('.fc-prev-button');
                                    const nextButton = document.querySelector('.fc-next-button');

                                    // Assign IDs to the buttons
                                    if (prevButton) {
                                        prevButton.id = 'PreviousButton'; // Set ID for Previous button
                                    }
                                    if (nextButton) {
                                        nextButton.id = 'NextButton'; // Set ID for Next button
                                    }

                                    var tooltip = new bootstrap.Tooltip(info.el, {
                                        title: info.event.extendedProps.description,
                                        html: true,
                                        placement: 'top',
                                        trigger: 'hover',
                                        container: 'body'
                                    });
                                },
                                eventClick: function (info) {
                                    alert(info.event.id);
                                },
                                headerToolbar: {
                                    left: 'title',
                                    right: 'prev,next',
                                }
                            });

                            calendar.render();
                            calendar.updateSize();

                            // Always enable Previous and Next buttons
                            const enableButtons = () => {
                                $('#PreviousButton').prop('disabled', false); // Ensure buttons are not disabled
                                $('#PreviousButton').removeClass('fc-button-disabled'); // Remove disabled class if it exists
                            };

                            // Attach event listeners to manage custom functionality
                            $('#PreviousButton').on('click', function (event) {
                                event.preventDefault(); // Prevent default navigation
                                enableButtons(); // Ensure buttons are enabled
                            });

                            // Enable buttons when the calendar is rendered
                            enableButtons();

                            if (moment(this.CurrentMonth).format('MMMM YYYY') == moment().format('MMMM YYYY')) {
                                $(".fc-prev-button").addClass("previous-disabled");
                                $(".fc-prev-button").prop("disabled", true); // Element(s) are now enabled.
                            }
                            else {
                                $(".fc-prev-button").removeClass("previous-disabled");
                                $(".fc-prev-button").prop("disabled", false); // Element(s) are now enabled.
                            }
                        }
                    });
            },
            ChangeProject: function () {
                var proj = this.Project;
                $.each(this.Projects, function (i, v) {
                    if (v.Code == proj) {
                        proj = v.Description;
                        return false;
                    }
                });

                this.BookingSummary.Project = proj;
                this.GetCustomerAccounts();
                //$("#contracts").val("Choose");
                this.ContractDetails.PANo = ''
                this.ContractDetails.Lot = '';
                this.ContractDetails.ProjectDescription = '';
                this.ContractDetails.BalanceFormatted = '';
                this.GetAppointmentByProjectCode();
            },
            ViewAppointment: function () {
                window.location.href = "/IntermentAppointment/";
            },
            GetCustomerAccounts: function () {
                var projectCode = this.Project;

                var param = {
                    EmailAddress: userEmail,
                    ProjectCodes: projectCode,
                    MobileNo: userMobile,

                };
                axios.post(this.APIURL + 'api/Reference/GetCustomerAccounts', param)
                    .then(response => {

                        if (app.notNullOrUndefined(response.data)) {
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

                    if (details.Balance <= 0) {
                        details.PaymentStatus = "Fully Paid";
                        details.BalanceFormatted = 0.00;
                        details.Balance = 0;
                    }

                } else {
                    details.PANo = '';
                    details.Lot = '';
                    details.Project = '';
                    details.ProjectDescription = '';
                    details.BalanceFormatted = '';
                    details.Balance = 0;
                    details.PaymentStatus = "Unpaid";

                    this.IntermentFees = [];
                }

                this.GetIntermentInfo();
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
                }
                else if (step == 4 && errorModel.IsStep3Valid) {
                    //var fees = [];

                    //$.each(this.IntermentFees, function (i, v) {
                    //    if (v.IsAvailed) {
                    //        var ctr = i + 1;

                    //        fees.push({
                    //            NameOfFee: v.NameOfFee,
                    //            Amount: v.Amount,
                    //            NameOfFeeDescription: (ctr.toString() + '. ') + v.NameOfFee,
                    //            AmountFormatted: app.formatNumber(v.Amount, 2)
                    //        });
                    //    }
                    //});

                    //var discount = 0;
                    //if (this.HasImage && fees.length > 0) {
                    //    discount = fees[0].Amount * (parseFloat(discountPercentage) / 100);
                    //}
                    //this.DiscountAmount = numeral(isNaN(discount) ? 0 : discount).format("0,0.00");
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
                this.IntermentFees = [];
                this.AdditionalFees = [];
                this.ReservationFee = [];
                this.LotBalance = [];
                var finalIntermentFee = 0;

                this.ReservationFee.push({
                    NameOfFee: 'Reservation Fee',
                    Amount: 5000,
                    DisplayOrder: 1,
                    IsAvailed: true,
                    IsDisabled: false,
                });

                //Total Lot Fees
                this.LotBalance.push({
                    NameOfFee: 'Outstanding Balance On Lot',
                    Amount: this.ContractDetails.Balance,
                    DisplayOrder: 2,
                    IsAvailed: true,
                    IsDisabled: false,
                });

                this.LotBalance.push({
                    NameOfFee: 'Less: Discounts(Full payments, PDC, etc.)',
                    Amount: 0,
                    DisplayOrder: 3,
                    IsAvailed: true,
                    IsDisabled: false,
                });

                //Total Interment Fees
                var TypeOfTheDay;

                const date = new Date($('#DateOfInterment').val());
                const day = date.getDay();

                if (day === 0 || day === 6) {
                    TypeOfTheDay = "Weekend";
                } else {
                    TypeOfTheDay = "Weekday";
                }

                if (TypeOfTheDay === 'Weekday') {
                    this.IntermentFees.push({
                        NameOfFee: 'Gross Interment Fee (Weekdays)',
                        Amount: 31000,
                        DisplayOrder: 4,
                        IsAvailed: true,
                        IsDisabled: false,
                    });
                }
                else {
                    this.IntermentFees.push({
                        NameOfFee: 'Gross Interment Fee (Weekends)',
                        Amount: 36000,
                        DisplayOrder: 4,
                        IsAvailed: true,
                        IsDisabled: false,
                    });
                }

                this.IntermentFees.push({
                    NameOfFee: 'Less: Deductions, if any reserved niche',
                    Amount: 0,
                    DisplayOrder: 5,
                    IsAvailed: true,
                    IsDisabled: false,
                });

                this.IntermentFees.push({
                    NameOfFee: 'Less: Discretionary discount',
                    Amount: 0,
                    DisplayOrder: 7,
                    IsAvailed: true,
                    IsDisabled: false,
                });

                const reservationFee = this.ReservationFee;
                const lotBalance = this.LotBalance;
                const fees = this.IntermentFees;

                //Net After Deduction 
                var deductionNet = fees[0].Amount - fees[1].Amount;
                //var deductionNet = fees[0].Amount;

                this.AdditionalFees.push({
                    NameOfFee: 'Net After Deduction',
                    Amount: deductionNet,
                    DisplayOrder: 6,
                    IsAvailed: true,
                    IsDisabled: true,
                });

                //Net after Discretionary Discount 
                var discretionaryDiscountNet = deductionNet - fees[2].Amount;
                //var discretionaryDiscountNet = deductionNet

                this.AdditionalFees.push({
                    NameOfFee: 'Net After Discretionary Discount',
                    Amount: discretionaryDiscountNet,
                    DisplayOrder: 8,
                    IsAvailed: true,
                    IsDisabled: true,
                });

                finalIntermentFee = discretionaryDiscountNet;

                //If Deceased Is Senior Citizen or PWD
                if (this.IntermentAppointmentDetails.IsSeniorCitizen) {
                    finalIntermentFee = 0;

                    //Calculate Vat
                    var vatAmount = discretionaryDiscountNet * this.VatRate;

                    this.AdditionalFees.push({
                        NameOfFee: 'Less: VAT',
                        Amount: vatAmount,
                        DisplayOrder: 9,
                        IsAvailed: true,
                        IsDisabled: false,
                    });

                    //Net Of Vat
                    var vatNet = discretionaryDiscountNet - vatAmount;

                    this.AdditionalFees.push({
                        NameOfFee: 'Interment fee, net of VAT',
                        Amount: vatNet,
                        DisplayOrder: 10,
                        IsAvailed: true,
                        IsDisabled: true,
                    });

                    //Calculate SC/PWD Discount
                    var scPwdDiscountAmount = vatNet * this.ScPwdDiscountRate;

                    this.AdditionalFees.push({
                        NameOfFee: 'Less: SC/PWD discount',
                        Amount: scPwdDiscountAmount,
                        DisplayOrder: 11,
                        IsAvailed: true,
                        IsDisabled: false,
                    });

                    //Calculate Net Of Interment
                    var intermentFeeNet = vatNet - scPwdDiscountAmount;

                    this.AdditionalFees.push({
                        NameOfFee: 'Net Interment Fee',
                        Amount: intermentFeeNet,
                        DisplayOrder: 12,
                        IsAvailed: true,
                        IsDisabled: false,
                    });

                    finalIntermentFee = intermentFeeNet;
                }

                this.TotalAmountServices = finalIntermentFee + reservationFee[0].Amount + (lotBalance[0].Amount + lotBalance[1].Amount);

                //this.ComputeTotalServices(0);

                var initalIntermentFees = this.IntermentFees;

                //Addtional Discount Fees
                this.IntermentFees = this.IntermentFees.concat(this.AdditionalFees);
                this.IntermentFees.sort((a, b) => a.DisplayOrder - b.DisplayOrder)

                //Push to selectedfees
                this.SelectedFees = this.ReservationFee.concat(this.LotBalance, initalIntermentFees);
                this.SelectedFees.sort((a, b) => a.DisplayOrder - b.DisplayOrder);

                //axios.get(this.APIURL + 'api/Reference/GetIntermentSetupsBy?projectCode=' + pc)
                //    .then(response => {

                //        if (app.notNullOrUndefined(response.data)) {
                //            var fees = [];
                //            $.each(response.data, function (i, v) {
                //                if (v.NameOfFee == typeOfTheDay) {
                //                    fees.push({
                //                        Id: v.Id,
                //                        Key: v.ComposedId.split("_").pop(),
                //                        NameOfFee: v.NameOfFee,
                //                        Amount: v.Amount,
                //                        DisplayOrder: 1,
                //                        IsAvailed: true,
                //                        IsDisabled: true
                //                    });
                //                }
                //            });

                //            this.IntermentFees = fees;


                //        } else {
                //            this.IntermentFees = [];
                //        }

                //    });
            },
            //PushSelectedFees: function () {
            //    var selectedFees = [];
            //    $.each(this.IntermentFees, function (i, v) {
            //        if (v.IsAvailed) {
            //            selectedFees.push({
            //                IntermentSetupId: v.Id,
            //                IntermentSetupKey: v.Key,
            //                NameOfFee: v.NameOfFee,
            //                Amount: v.Amount,
            //                DisplayOrder: v.DisplayOrder,
            //                IsAvailed: true,
            //                IsDisabled: true,
            //            });
            //        }
            //    });

            //    this.SelectedFees = selectedFees;
            //    this.SelectedFees.sort((a, b) => a.DisplayOrder - b.DisplayOrder);
            //},
            //ComputeTotalServices: function (index) {
            //    var result = 0;

            //    $.each(this.IntermentFees, function (i, v) {
            //        if (v.IsAvailed) {
            //            result += v.Amount;
            //        }
            //    });

            //    this.TotalAmountServices = result;
            //    this.PushSelectedFees();
            //},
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
            ChangeInscription: function () {
                var selected = this.ContractDetails.MarbleMessage;
                var data = Enumerable.From(this.Inscription).First(function (x) {
                    return x.Value == selected;
                });
                this.ContractDetails.MarbleMessage = data.Text;
            },
            Save: function (paymentFrom) {
                if (this.ContractDetails.IsPartialPayment && parseFloat(this.ContractDetails.PartialPayment) < 5000) {
                    appNotifier.Show('error', 'Appointment Creation Failed', 'Your partial payment must be greater than or equal ₱5,000');
                }
                else {
                    var contractDetails = this.ContractDetails;

                    formData.delete('intermentData');
                    formData.delete('intermentDetails');
                    formData.delete('intermentDetails2');
                    formData.delete('intermentDetails3');
                    formData.delete('intermentDetails4');
                    formData.delete('intermentDetails5');
                    formData.delete('intermentDetails6');
                    formData.delete('intermentFees');

                    var param = {
                        ContractId: contractDetails.ContractId,
                        ContractKey: contractDetails.ContractKey,
                        PANo: contractDetails.PANo,
                        LotDescription: contractDetails.Lot,
                        DeceasedFirstName: contractDetails.DeceasedFirstName,
                        DeceasedMiddleName: contractDetails.DeceasedMiddleName,
                        DeceasedLastName: contractDetails.DeceasedLastName,
                        DateOfBirth: $('#dateOfBirth').val(),
                        DateOfDeath: $('#dateOfDeath').val(),
                        DateOfAppointment: $('#SelectedDate').val(),
                        Note: contractDetails.Note,
                        Gender: contractDetails.Gender,
                        DateOfInterment: $("#SelectedDate").val(),
                        TimeSlotId: this.SelectedTimeSlot,
                        IntermentType: this.IntermentType,
                        IsSeniorCitizen: true,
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
                        IsOnlinePayment: paymentFrom,
                        HasSecondDeceased: this.HasSecondDeceased,
                        HasThirdDeceased: this.HasThirdDeceased,
                        HasFourthDeceased: this.HasFourthDeceased,
                        HasFifthDeceased: this.HasFifthDeceased,
                        HasSixthDeceased: this.HasSixthDeceased,
                        HasFirstInterment: this.HasFirstInterment,
                        HasSecondInterment: this.HasSecondInterment,
                        TimeOfAppointment: contractDetails.TimeOfAppointment,
                        EndTimeOfAppointment: contractDetails.EndTimeOfAppointment,
                        IntermentBodyType: contractDetails.SelectedBodyType,
                        IsPartialPayment: contractDetails.IsPartialPayment,
                        PartialPaymentAmount: contractDetails.PartialPayment,
                        AmountToBePaid: this.TotalAmountServices,
                        FinalAmountToBePaid: this.TotalAmountServices,
                        TypeOfDay: contractDetails.TypeOfDay,
                        //IntermentBookingDate = $("#SelectedDate").val(),
                    };
                    formData.append('intermentData', JSON.stringify(param));
                    formData.append('intermentDetails', JSON.stringify(this.IntermentAppointmentDetails));
                    formData.append('intermentDetails2', JSON.stringify(this.IntermentAppointmentDetails2));
                    formData.append('intermentDetails3', JSON.stringify(this.IntermentAppointmentDetails3));
                    formData.append('intermentDetails4', JSON.stringify(this.IntermentAppointmentDetails4));
                    formData.append('intermentDetails5', JSON.stringify(this.IntermentAppointmentDetails5));
                    formData.append('intermentDetails6', JSON.stringify(this.IntermentAppointmentDetails6));
                    formData.append('intermentFees', JSON.stringify(this.SelectedFees));

                    axios.post('../../api/Transaction/CreateIntermentAppointmentNew', formData)
                        .then(response => {
                            if (app.notNullOrUndefined(response.data)) {
                                if (response.data.IsSuccessful) {
                                    appNotifier.Show('success', 'Appointment Creation Success', response.data.Messages);
                                    var OrderRef = response.data.OrderRef;
                                    var PurchaseAgreementNumber = response.data.PurchaseAgreementNumber;
                                    var successURL = "/IntermentAppointment/IntermentAppointmentStatus?refNo=" + OrderRef + "&status=S&paNo=" + PurchaseAgreementNumber;
                                    window.location.replace(successURL);
                                }
                                else {
                                    appNotifier.Show('error', 'Appointment Creation Failed', response.data.Messages);
                                }
                            }
                        });
                }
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
            },
            ResetStep: function () {
                this.IsStep1Done = false;
                this.IsStep2Done = false;
                this.IsStep3Done = false;
                this.IsStep4Done = false;
                this.IsStep5Done = false;
            },
            ResetStepValidation: function () {
                this.IsStep1Valid = false;
                this.IsStep2Valid = false;
                this.IsStep3Valid = false;
                this.IsStep4Valid = false;
                this.IsStep5Valid = false;
            },
            ValidateCurrentStep: function (currentStep) {
                if (currentStep == 1) {
                    var validated = true;
                    if (this.Project == "" || this.Project == "-") {
                        this.ErrorModel.Projects = 'Please select a project';
                        validated = false;
                    }
                    else {
                        this.ErrorModel.Projects = '';
                    }
                    if (!app.stringNotNullorEmpty(this.ContractDetails.PANo)) {
                        this.ErrorModel.ContractMessage = 'Please select a contract';
                        validated = false;
                    }
                    else {
                        this.ErrorModel.ContractMessage = '';
                    }


                    if (validated) {
                        this.ResetStep();
                        this.ResetStepValidation();
                        this.IsStep1Valid = true;
                        this.IsStep2Done = true;
                        this.CurrentStep = this.CurrentStep + 1;
                        setTimeout(() => this.RenderCalendar(), 300);
                        this.CurrentProgress = 40;
                        this.CheckIntermentService();
                    }
                    else {
                        appNotifier.Show('error', 'step 1 failed', 'Please check if all the fields inputted are valid.');
                    }

                    //Validation for first and second interment
                    //if (!this.HasFirstInterment || !this.HasSecondInterment) {

                    //    if (validated) {
                    //        this.ResetStep();
                    //        this.ResetStepValidation();
                    //        this.IsStep1Valid = true;
                    //        this.IsStep2Done = true;
                    //        this.CurrentStep = this.CurrentStep + 1;
                    //        setTimeout(() => this.RenderCalendar(), 300);
                    //        this.CurrentProgress = 40;
                    //        this.CheckIntermentService();
                    //    }
                    //    else {
                    //        appNotifier.Show('error', 'step 1 failed', 'Please check if all the fields inputted are valid.');
                    //    }
                    //}
                    //else {
                    //    appNotifier.Show('error', 'step 1 failed', 'Your lot is fully utilize and we cannot accept further interment, and suggest buy another lot, or contact the office');
                    //}
                }                
                
                if (currentStep == 2) {
                    var validated2 = true;

                    if ($("#SelectedDate").val() == "") {
                        appNotifier.Show('error', 'Interment Appointment', "Please choose your preferred interment date");
                        validated2 = false;
                    }

                    if (this.IntermentType == "") {
                        this.ErrorModel.IntermentType = 'Interment service is required';
                        validated2 = false;
                    }
                    else {
                        this.ErrorModel.IntermentType = '';
                    }

                    if (this.SelectedTimeSlot == "") {
                        this.ErrorModel.SelectedTimeSlot = 'Time slot is required';
                        validated2 = false;
                    }
                    else {
                        this.ErrorModel.SelectedTimeSlot = '';
                    }
                    this.GetIntermentFees(this.Project);
                    if (validated2) {
                        this.CurrentStep = this.CurrentStep + 1;
                        this.CurrentProgress = 60;

                        axios.get('../../api/Transaction/IsIntermentTimeSlotAvailable?projectCode=' + this.Project + '&intermentDate=' + $("#SelectedDate").val() + '&timeSlotId=' + this.SelectedTimeSlot)
                            .then(response => {
                                if (response.data) {
                                    this.ResetStep();
                                    this.ResetStepValidation();
                                    this.IsStep2Valid = true;
                                    this.IsStep3Done = true;
                                }
                                else {
                                    this.CurrentStep = 2;
                                    this.CurrentProgress = 40;
                                    appNotifier.Show('error', 'step 2 failed', 'The time slot you have selected has been booked by another client recently. Please choose another time slot.');
                                }
                            });
                    }
                    else {
                        appNotifier.Show('error', 'step 2 failed', 'Please check if all the fields inputted are valid.');
                    }
                }       
                
                if (currentStep == 3) {
                    var validated3 = true;

                    if (this.ContractDetails.MainIntermentBodyType == "") {
                        this.ErrorModel.MainIntermentBodyType = 'Interment Body Type is required';
                        validated3 = false;
                    }
                    else {
                        this.ErrorModel.MainIntermentBodyType = '';
                    }

                    if (this.ContractDetails.MainIntermentBodyType == '1FR' || this.ContractDetails.MainIntermentBodyType == '1BR' || this.ContractDetails.MainIntermentBodyType == '1AR') {
                        if (this.ContractDetails.Rider == '') {
                            this.ErrorModel.Rider = 'Number of rider is required';
                            validated3 = false;
                        }
                    }
                    else {
                        this.ErrorModel.Rider = '';
                    }

                    //Deceased #1 Validation
                    if (this.IntermentAppointmentDetails.DeceasedFirstName == "") {
                        this.IntermentAppointmentDetailsErrorModel.DeceasedFirstName = 'First name is required';
                        validated3 = false;
                    }
                    else {
                        this.IntermentAppointmentDetailsErrorModel.DeceasedFirstName = '';
                    }

                    if (this.IntermentAppointmentDetails.DeceasedMiddleName == "") {
                        this.IntermentAppointmentDetailsErrorModel.DeceasedMiddleName = 'Middle name is required';
                        validated3 = false;
                    }
                    else {
                        this.IntermentAppointmentDetailsErrorModel.DeceasedMiddleName = '';
                    }

                    if (this.IntermentAppointmentDetails.DeceasedLastName == "") {
                        this.IntermentAppointmentDetailsErrorModel.DeceasedLastName = 'Last name is required';
                        validated3 = false;
                    }
                    else {
                        this.IntermentAppointmentDetailsErrorModel.DeceasedLastName = '';
                    }

                    if (this.IntermentAppointmentDetails.DateOfBirth == "") {
                        this.IntermentAppointmentDetailsErrorModel.DateOfBirth = 'Date Of Birth is required';
                        validated3 = false;
                    }
                    else if (!moment(this.IntermentAppointmentDetails.DateOfBirth).isValid()) {
                        this.IntermentAppointmentDetailsErrorModel.DateOfBirth = 'Date Of Birth is invalid format';
                        validated3 = false;
                    }
                    else {
                        this.IntermentAppointmentDetailsErrorModel.DateOfBirth = '';
                    }

                    if (this.IntermentAppointmentDetails.DateOfDeath == "") {
                        this.IntermentAppointmentDetailsErrorModel.DateOfDeath = 'Date Of Death is required';
                        validated3 = false;
                    }
                    else if (!moment(this.IntermentAppointmentDetails.DateOfDeath).isValid()) {
                        this.IntermentAppointmentDetailsErrorModel.DateOfDeath = 'Date Of Death is invalid format';
                        validated3 = false;
                    }
                    else if (new Date(this.IntermentAppointmentDetails.DateOfBirth) > new Date(this.IntermentAppointmentDetails.DateOfDeath)) {
                        this.IntermentAppointmentDetailsErrorModel.DateOfDeath = 'Date Of Death cannot be less than the Date of Birth';
                        validated3 = false;
                    }
                    else {
                        this.IntermentAppointmentDetailsErrorModel.DateOfDeath = '';
                    }

                    if (this.IntermentAppointmentDetails.DateOfInterment == "") {
                        this.IntermentAppointmentDetailsErrorModel.DateOfInterment = 'Date Of Interment is required';
                        validated3 = false;
                    }
                    else if (!moment(this.IntermentAppointmentDetails.DateOfInterment).isValid()) {
                        this.IntermentAppointmentDetailsErrorModel.DateOfInterment = 'Date Of Interment is invalid format';
                        validated3 = false;
                    }
                    else {
                        this.IntermentAppointmentDetailsErrorModel.DateOfInterment = '';
                    }

                    if (this.IntermentAppointmentDetails.IntermentBodyType == "") {
                        this.IntermentAppointmentDetailsErrorModel.IntermentBodyType = 'Interment Body Type is required';
                        validated3 = false;
                    }
                    else {
                        this.IntermentAppointmentDetailsErrorModel.IntermentBodyType = '';
                    }

                    if (this.IntermentAppointmentDetails.RelationToLotOwner == "") {
                        this.IntermentAppointmentDetailsErrorModel.RelationToLotOwner = 'Relation To Lot Owner is required';
                        validated3 = false;
                    }
                    else {
                        this.IntermentAppointmentDetailsErrorModel.RelationToLotOwner = '';
                    }
                    if (this.IntermentAppointmentDetails.IsSeniorCitizen) {
                        if (this.IntermentAppointmentDetails.SeniorCitizenIdNumber == "") {
                            this.IntermentAppointmentDetailsErrorModel.SeniorCitizenIdNumber = 'Senior Citizen Number is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetailsErrorModel.SeniorCitizenIdNumber = '';
                        }
                    }
                    
                    //Deceased #2 Validation
                    if (this.HasSecondDeceased) {
                        if (this.IntermentAppointmentDetails2.DeceasedFirstName == "") {
                            this.IntermentAppointmentDetails2ErrorModel.DeceasedFirstName = 'First name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails2ErrorModel.DeceasedFirstName = '';
                        }

                        if (this.IntermentAppointmentDetails2.DeceasedMiddleName == "") {
                            this.IntermentAppointmentDetails2ErrorModel.DeceasedMiddleName = 'Middle name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails2ErrorModel.DeceasedMiddleName = '';
                        }

                        if (this.IntermentAppointmentDetails2.DeceasedLastName == "") {
                            this.IntermentAppointmentDetails2ErrorModel.DeceasedLastName = 'Last name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails2ErrorModel.DeceasedLastName = '';
                        }


                        if (this.IntermentAppointmentDetails2.DateOfBirth == "") {
                            this.IntermentAppointmentDetails2ErrorModel.DateOfBirth = 'Date Of Birth is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails2.DateOfBirth).isValid()) {
                            this.IntermentAppointmentDetails2ErrorModel.DateOfBirth = 'Date Of Birth is invalid format';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails2ErrorModel.DateOfBirth = '';
                        }

                        if (this.IntermentAppointmentDetails2.DateOfDeath == "") {
                            this.IntermentAppointmentDetails2ErrorModel.DateOfDeath = 'Date Of Death is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails2.DateOfDeath).isValid()) {
                            this.IntermentAppointmentDetails2ErrorModel.DateOfDeath = 'Date Of Death is invalid format';
                            validated3 = false;
                        }
                        else if (new Date(this.IntermentAppointmentDetails2.DateOfBirth) > new Date(this.IntermentAppointmentDetails2.DateOfDeath)) {
                            this.IntermentAppointmentDetails2ErrorModel.DateOfDeath = 'Date Of Death cannot be less than the Date of Birth';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails2ErrorModel.DateOfDeath = '';
                        }

                        if (this.IntermentAppointmentDetails2.DateOfInterment == "") {
                            this.IntermentAppointmentDetails2ErrorModel.DateOfInterment = 'Date Of Interment is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails2.DateOfInterment).isValid()) {
                            this.IntermentAppointmentDetails2ErrorModel.DateOfInterment = 'Date Of Interment is invalid format';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails2ErrorModel.DateOfInterment = '';
                        }

                        if (this.IntermentAppointmentDetails2.IntermentBodyType == "") {
                            this.IntermentAppointmentDetails2ErrorModel.IntermentBodyType = 'Interment Body Type is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails2ErrorModel.IntermentBodyType = '';
                        }

                        if (this.IntermentAppointmentDetails2.RelationToLotOwner == "") {
                            this.IntermentAppointmentDetails2ErrorModel.RelationToLotOwner = 'Relation To Lot Owner is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails2ErrorModel.RelationToLotOwner = '';
                        }

                        if (this.IntermentAppointmentDetails2.IsSeniorCitizen) {
                            if (this.IntermentAppointmentDetails2.SeniorCitizenIdNumber == "") {
                                this.IntermentAppointmentDetails2ErrorModel.SeniorCitizenIdNumber = 'Senior Citizen Number is required';
                                validated3 = false;
                            }
                            else {
                                this.IntermentAppointmentDetails2ErrorModel.SeniorCitizenIdNumber = '';
                            }
                        }
                    }  
                    
                    //Deceased #3 Validation
                    if (this.HasThirdDeceased) {
                        if (this.IntermentAppointmentDetails3.DeceasedFirstName == "") {
                            this.IntermentAppointmentDetails3ErrorModel.DeceasedFirstName = 'First name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails3ErrorModel.DeceasedFirstName = '';
                        }

                        if (this.IntermentAppointmentDetails3.DeceasedMiddleName == "") {
                            this.IntermentAppointmentDetails3ErrorModel.DeceasedMiddleName = 'Middle name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails3ErrorModel.DeceasedMiddleName = '';
                        }

                        if (this.IntermentAppointmentDetails3.DeceasedLastName == "") {
                            this.IntermentAppointmentDetails3ErrorModel.DeceasedLastName = 'Last name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails3ErrorModel.DeceasedLastName = '';
                        }


                        if (this.IntermentAppointmentDetails3.DateOfBirth == "") {
                            this.IntermentAppointmentDetails3ErrorModel.DateOfBirth = 'Date Of Birth is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails3.DateOfBirth).isValid()) {
                            this.IntermentAppointmentDetails3ErrorModel.DateOfBirth = 'Date Of Birth is invalid format';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails3ErrorModel.DateOfBirth = '';
                        }

                        if (this.IntermentAppointmentDetails3.DateOfDeath == "") {
                            this.IntermentAppointmentDetails3ErrorModel.DateOfDeath = 'Date Of Death is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails3.DateOfDeath).isValid()) {
                            this.IntermentAppointmentDetails3ErrorModel.DateOfDeath = 'Date Of Death is invalid format';
                            validated3 = false;
                        }
                        else if (new Date(this.IntermentAppointmentDetails3.DateOfBirth) > new Date(this.IntermentAppointmentDetails3.DateOfDeath)) {
                            this.IntermentAppointmentDetails3ErrorModel.DateOfDeath = 'Date Of Death cannot be less than the Date of Birth';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails3ErrorModel.DateOfDeath = '';
                        }

                        if (this.IntermentAppointmentDetails3.DateOfInterment == "") {
                            this.IntermentAppointmentDetails3ErrorModel.DateOfInterment = 'Date Of Interment is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails3.DateOfInterment).isValid()) {
                            this.IntermentAppointmentDetails3ErrorModel.DateOfInterment = 'Date Of Interment is invalid format';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails3ErrorModel.DateOfInterment = '';
                        }

                        if (this.IntermentAppointmentDetails3.IntermentBodyType == "") {
                            this.IntermentAppointmentDetails3ErrorModel.IntermentBodyType = 'Interment Body Type is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails3ErrorModel.IntermentBodyType = '';
                        }

                        if (this.IntermentAppointmentDetails3.RelationToLotOwner == "") {
                            this.IntermentAppointmentDetails3ErrorModel.RelationToLotOwner = 'Relation To Lot Owner is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails3ErrorModel.RelationToLotOwner = '';
                        }

                        if (this.IntermentAppointmentDetails3.IsSeniorCitizen) {
                            if (this.IntermentAppointmentDetails3.SeniorCitizenIdNumber == "") {
                                this.IntermentAppointmentDetails3ErrorModel.SeniorCitizenIdNumber = 'Senior Citizen Number is required';
                                validated3 = false;
                            }
                            else {
                                this.IntermentAppointmentDetails3ErrorModel.SeniorCitizenIdNumber = '';
                            }
                        }
                    }

                    //Deceased #4 Validation
                    if (this.HasFourthDeceased) {
                        if (this.IntermentAppointmentDetails4.DeceasedFirstName == "") {
                            this.IntermentAppointmentDetails4ErrorModel.DeceasedFirstName = 'First name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails4ErrorModel.DeceasedFirstName = '';
                        }

                        if (this.IntermentAppointmentDetails4.DeceasedMiddleName == "") {
                            this.IntermentAppointmentDetails4ErrorModel.DeceasedMiddleName = 'Middle name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails4ErrorModel.DeceasedMiddleName = '';
                        }

                        if (this.IntermentAppointmentDetails4.DeceasedLastName == "") {
                            this.IntermentAppointmentDetails4ErrorModel.DeceasedLastName = 'Last name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails4ErrorModel.DeceasedLastName = '';
                        }


                        if (this.IntermentAppointmentDetails4.DateOfBirth == "") {
                            this.IntermentAppointmentDetails4ErrorModel.DateOfBirth = 'Date Of Birth is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails4.DateOfBirth).isValid()) {
                            this.IntermentAppointmentDetails4ErrorModel.DateOfBirth = 'Date Of Birth is invalid format';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails4ErrorModel.DateOfBirth = '';
                        }

                        if (this.IntermentAppointmentDetails4.DateOfDeath == "") {
                            this.IntermentAppointmentDetails4ErrorModel.DateOfDeath = 'Date Of Death is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails4.DateOfDeath).isValid()) {
                            this.IntermentAppointmentDetails4ErrorModel.DateOfDeath = 'Date Of Death is invalid format';
                            validated3 = false;
                        }
                        else if (new Date(this.IntermentAppointmentDetails4.DateOfBirth) > new Date(this.IntermentAppointmentDetails4.DateOfDeath)) {
                            this.IntermentAppointmentDetails4ErrorModel.DateOfDeath = 'Date Of Death cannot be less than the Date of Birth';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails4ErrorModel.DateOfDeath = '';
                        }

                        if (this.IntermentAppointmentDetails4.DateOfInterment == "") {
                            this.IntermentAppointmentDetails4ErrorModel.DateOfInterment = 'Date Of Interment is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails4.DateOfInterment).isValid()) {
                            this.IntermentAppointmentDetails4ErrorModel.DateOfInterment = 'Date Of Interment is invalid format';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails4ErrorModel.DateOfInterment = '';
                        }

                        if (this.IntermentAppointmentDetails4.IntermentBodyType == "") {
                            this.IntermentAppointmentDetails4ErrorModel.IntermentBodyType = 'Interment Body Type is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails4ErrorModel.IntermentBodyType = '';
                        }

                        if (this.IntermentAppointmentDetails4.RelationToLotOwner == "") {
                            this.IntermentAppointmentDetails4ErrorModel.RelationToLotOwner = 'Relation To Lot Owner is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails4ErrorModel.RelationToLotOwner = '';
                        }

                        if (this.IntermentAppointmentDetails4.IsSeniorCitizen) {
                            if (this.IntermentAppointmentDetails4.SeniorCitizenIdNumber == "") {
                                this.IntermentAppointmentDetails4ErrorModel.SeniorCitizenIdNumber = 'Senior Citizen Number is required';
                                validated3 = false;
                            }
                            else {
                                this.IntermentAppointmentDetails4ErrorModel.SeniorCitizenIdNumber = '';
                            }
                        }
                    }     

                    //Deceased #5 Validation
                    if (this.HasFifthDeceased) {
                        if (this.IntermentAppointmentDetails5.DeceasedFirstName == "") {
                            this.IntermentAppointmentDetails5ErrorModel.DeceasedFirstName = 'First name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails5ErrorModel.DeceasedFirstName = '';
                        }

                        if (this.IntermentAppointmentDetails5.DeceasedMiddleName == "") {
                            this.IntermentAppointmentDetails5ErrorModel.DeceasedMiddleName = 'Middle name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails5ErrorModel.DeceasedMiddleName = '';
                        }

                        if (this.IntermentAppointmentDetails5.DeceasedLastName == "") {
                            this.IntermentAppointmentDetails5ErrorModel.DeceasedLastName = 'Last name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails5ErrorModel.DeceasedLastName = '';
                        }


                        if (this.IntermentAppointmentDetails5.DateOfBirth == "") {
                            this.IntermentAppointmentDetails5ErrorModel.DateOfBirth = 'Date Of Birth is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails5.DateOfBirth).isValid()) {
                            this.IntermentAppointmentDetails5ErrorModel.DateOfBirth = 'Date Of Birth is invalid format';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails5ErrorModel.DateOfBirth = '';
                        }

                        if (this.IntermentAppointmentDetails5.DateOfDeath == "") {
                            this.IntermentAppointmentDetails5ErrorModel.DateOfDeath = 'Date Of Death is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails5.DateOfDeath).isValid()) {
                            this.IntermentAppointmentDetails5ErrorModel.DateOfDeath = 'Date Of Death is invalid format';
                            validated3 = false;
                        }
                        else if (new Date(this.IntermentAppointmentDetails5.DateOfBirth) > new Date(this.IntermentAppointmentDetails5.DateOfDeath)) {
                            this.IntermentAppointmentDetails5ErrorModel.DateOfDeath = 'Date Of Death cannot be less than the Date of Birth';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails5ErrorModel.DateOfDeath = '';
                        }

                        if (this.IntermentAppointmentDetails5.DateOfInterment == "") {
                            this.IntermentAppointmentDetails5ErrorModel.DateOfInterment = 'Date Of Interment is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails5.DateOfInterment).isValid()) {
                            this.IntermentAppointmentDetails5ErrorModel.DateOfInterment = 'Date Of Interment is invalid format';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails5ErrorModel.DateOfInterment = '';
                        }

                        if (this.IntermentAppointmentDetails5.IntermentBodyType == "") {
                            this.IntermentAppointmentDetails5ErrorModel.IntermentBodyType = 'Interment Body Type is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails5ErrorModel.IntermentBodyType = '';
                        }

                        if (this.IntermentAppointmentDetails5.RelationToLotOwner == "") {
                            this.IntermentAppointmentDetails5ErrorModel.RelationToLotOwner = 'Relation To Lot Owner is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails5ErrorModel.RelationToLotOwner = '';
                        }

                        if (this.IntermentAppointmentDetails5.IsSeniorCitizen) {
                            if (this.IntermentAppointmentDetails5.SeniorCitizenIdNumber == "") {
                                this.IntermentAppointmentDetails5ErrorModel.SeniorCitizenIdNumber = 'Senior Citizen Number is required';
                                validated3 = false;
                            }
                            else {
                                this.IntermentAppointmentDetails5ErrorModel.SeniorCitizenIdNumber = '';
                            }
                        }
                    }


                    //Deceased #6 Validation
                    if (this.HasSixthDeceased) {
                        if (this.IntermentAppointmentDetails6.DeceasedFirstName == "") {
                            this.IntermentAppointmentDetails6ErrorModel.DeceasedFirstName = 'First name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails6ErrorModel.DeceasedFirstName = '';
                        }

                        if (this.IntermentAppointmentDetails6.DeceasedMiddleName == "") {
                            this.IntermentAppointmentDetails6ErrorModel.DeceasedMiddleName = 'Middle name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails6ErrorModel.DeceasedMiddleName = '';
                        }

                        if (this.IntermentAppointmentDetails6.DeceasedLastName == "") {
                            this.IntermentAppointmentDetails6ErrorModel.DeceasedLastName = 'Last name is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails6ErrorModel.DeceasedLastName = '';
                        }


                        if (this.IntermentAppointmentDetails6.DateOfBirth == "") {
                            this.IntermentAppointmentDetails6ErrorModel.DateOfBirth = 'Date Of Birth is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails6.DateOfBirth).isValid()) {
                            this.IntermentAppointmentDetails6ErrorModel.DateOfBirth = 'Date Of Birth is invalid format';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails6ErrorModel.DateOfBirth = '';
                        }

                        if (this.IntermentAppointmentDetails6.DateOfDeath == "") {
                            this.IntermentAppointmentDetails6ErrorModel.DateOfDeath = 'Date Of Death is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails6.DateOfDeath).isValid()) {
                            this.IntermentAppointmentDetails6ErrorModel.DateOfDeath = 'Date Of Death is invalid format';
                            validated3 = false;
                        }
                        else if (new Date(this.IntermentAppointmentDetails6.DateOfBirth) > new Date(this.IntermentAppointmentDetails6.DateOfDeath)) {
                            this.IntermentAppointmentDetails6ErrorModel.DateOfDeath = 'Date Of Death cannot be less than the Date of Birth';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails6ErrorModel.DateOfDeath = '';
                        }

                        if (this.IntermentAppointmentDetails6.DateOfInterment == "") {
                            this.IntermentAppointmentDetails6ErrorModel.DateOfInterment = 'Date Of Interment is required';
                            validated3 = false;
                        }
                        else if (!moment(this.IntermentAppointmentDetails6.DateOfInterment).isValid()) {
                            this.IntermentAppointmentDetails6ErrorModel.DateOfInterment = 'Date Of Interment is invalid format';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails6ErrorModel.DateOfInterment = '';
                        }

                        if (this.IntermentAppointmentDetails6.IntermentBodyType == "") {
                            this.IntermentAppointmentDetails6ErrorModel.IntermentBodyType = 'Interment Body Type is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails6ErrorModel.IntermentBodyType = '';
                        }

                        if (this.IntermentAppointmentDetails6.RelationToLotOwner == "") {
                            this.IntermentAppointmentDetails6ErrorModel.RelationToLotOwner = 'Relation To Lot Owner is required';
                            validated3 = false;
                        }
                        else {
                            this.IntermentAppointmentDetails6ErrorModel.RelationToLotOwner = '';
                        }

                        if (this.IntermentAppointmentDetails6.IsSeniorCitizen) {
                            if (this.IntermentAppointmentDetails6.SeniorCitizenIdNumber == "") {
                                this.IntermentAppointmentDetails6ErrorModel.SeniorCitizenIdNumber = 'Senior Citizen Number is required';
                                validated3 = false;
                            }
                            else {
                                this.IntermentAppointmentDetails6ErrorModel.SeniorCitizenIdNumber = '';
                            }
                        }
                    }

                    //Marble Details
                    if (this.ContractDetails.EpitaphText == "") {
                        this.ErrorModel.EpitaphText = 'Epitaph is required';
                        validated3 = false;
                    }
                    else {
                        this.ErrorModel.EpitaphText = '';
                    }
                    if (this.ContractDetails.MarbleCharacter == "") {
                        this.ErrorModel.MarbleCharacter = 'Character is required';
                        validated3 = false;
                    }
                    else {
                        this.ErrorModel.MarbleCharacter = '';
                    }
                    if (this.ContractDetails.MarbleMessage == "") {
                        this.ErrorModel.MarbleMessage = 'Message is required';
                        validated3 = false;
                    }
                    else {
                        this.ErrorModel.MarbleMessage = '';
                    }

                    if (validated3) {
                        this.ResetStep();
                        this.ResetStepValidation();
                        this.IsStep3Valid = true;
                        this.IsStep4Done = true;
                        this.CurrentStep = this.CurrentStep + 1;
                        this.CurrentProgress = 80;
                    }
                    else {
                        appNotifier.Show('error', 'step 3 failed', 'Please check if all the fields inputted are valid.');
                    }
                }

                if (currentStep == 4) {
                    var validated4 = true;

                    if (this.ContractDetails.IsPartialPayment) {
                        if (this.ContractDetails.PartialPayment == "") {
                            this.ErrorModel.PartialPayment = 'Partial Payment amount is required';
                            validated4 = false;
                        }
                        else if (this.ContractDetails.PartialPayment <= 0) {
                            this.ErrorModel.PartialPayment = 'Partial Payment amount cannot be less than or equal to zero.';
                            validated4 = false;
                        }
                        else {
                            this.ErrorModel.PartialPayment = '';
                        }
                    }

                    if (validated4) {
                        this.ResetStep();
                        this.ResetStepValidation();
                        this.IsStep4Valid = true;
                        this.IsStep5Done = true;
                        this.CurrentStep = this.CurrentStep + 1;
                        this.CurrentProgress = 100;
                    }
                    else {
                        appNotifier.Show('error', 'step 4 failed', 'Please check if all the fields inputted are valid.');
                    }
                }

                // Change style of steps and progress bar
                if (this.CurrentStep == 1 && this.IsStep1Valid) {
                    this.ValidateCurrentStep(this.CurrentStep);
                }

                if (this.CurrentStep == 2 && this.IsStep2Valid) {
                    this.ValidateCurrentStep(this.CurrentStep);
                }
                if (this.CurrentStep == 3 && this.IsStep3Valid) {
                    this.ValidateCurrentStep(this.CurrentStep);
                }

                if (this.CurrentStep == 4 && this.IsStep4Valid) {
                    this.ValidateCurrentStep(this.CurrentStep);
                }

                if (this.CurrentStep == 5 && this.IsStep5Valid) {
                    this.ValidateCurrentStep(this.CurrentStep);
                }
            },
            ProceedToNext: function () {
                this.ValidateCurrentStep(this.CurrentStep);

                if (this.IsStep1Valid || this.IsStep2Valid || this.IsStep3Valid || this.IsStep4Valid || this.IsStep5Valid) {

                    var PastStep = this.CurrentStep;

                    if (this.CurrentStep > 1) {
                        PastStep = this.CurrentStep - 1;
                    }

                    $("#step-" + PastStep).removeClass("text-current");
                    $("#step-" + PastStep).addClass("text-done");


                    $("#step-" + this.CurrentStep).removeClass("text-void");
                    $("#step-" + this.CurrentStep).addClass("text-current");

                    $('#theprogressbar').attr('aria-valuenow', this.CurrentProgress).css('width', this.CurrentProgress + '%');
                }
            },
            ProceedToPrevious: function () {
                var PastStep = this.CurrentStep;
                this.CurrentStep = this.CurrentStep - 1;                

                this.CurrentProgress = this.CurrentProgress - 20;


                if (this.CurrentStep == 1) {
                    this.ResetStep();
                    this.IsStep1Done = true;
                }

                if (this.CurrentStep == 2) {
                    this.ResetStep();
                    this.IsStep2Done = true;
                }

                if (this.CurrentStep == 3) {
                    this.ResetStep();
                    this.IsStep3Done = true;
                }

                if (this.CurrentStep == 4) {
                    this.ResetStep();
                    this.IsStep4Done = true;
                }

                if (this.CurrentStep == 5) {
                    this.ResetStep();
                    this.IsStep5Done = true;
                }

                $("#step-" + PastStep).removeClass("text-done");
                $("#step-" + PastStep).removeClass("text-current");
                $("#step-" + PastStep).addClass("text-void");

                $("#step-" + this.CurrentStep).removeClass("text-done");
                $("#step-" + this.CurrentStep).removeClass("text-current");
                $("#step-" + this.CurrentStep).addClass("text-current");

                $('#theprogressbar').attr('aria-valuenow', this.CurrentProgress).css('width', this.CurrentProgress + '%');
            },
            GetIntermentInfo: function () {
                var pc = this.Project;
                axios.get(this.APIURL + '/api/Reference/GetContractByPaNoProject?paNumber=' + this.ContractDetails.PANo + '&projectCode=' + pc)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.ContractIdKey = response.data.ComposedId.toUpperCase();
                            this.ContractDetails.ContractId = this.ContractIdKey.split("_").shift();
                            this.ContractDetails.ContractKey = this.ContractIdKey.split("_").pop();
                            axios.get(this.APIURL + '/api/Reference/GetIntermentsByContractProj?ContractIdKey=' + this.ContractIdKey + '&ProjectCode=' + pc)
                                .then(response => {
                                    if (app.notNullOrUndefined(response.data)) {

                                        var IntermentDetails = response.data[0].IntermentDetails;
                                        var IntermentDetailsList = [];
                                        var HasFirstInterment;

                                        $.each(IntermentDetails, function (i, v) {

                                            //Set interment body type description
                                            var IntermentBodyType;
                                            if (v.IntermentBodyType == 'B') {
                                                IntermentBodyType = 'bone';
                                            }
                                            else if (v.IntermentBodyType == 'BB') {
                                                IntermentBodyType = 'bone interment with 1 bone rider';
                                            }
                                            else if (v.IntermentBodyType == 'BBB') {
                                                IntermentBodyType = 'bone interment with 2 bone riders';
                                            }
                                            else if (v.IntermentBodyType == 'F') {
                                                IntermentBodyType = 'full body';
                                            }
                                            else if (v.IntermentBodyType == 'FB') {
                                                IntermentBodyType = 'fullbody with 1 bone rider';
                                            }
                                            else if (v.IntermentBodyType == 'FBB') {
                                                IntermentBodyType = 'fullbody with 2 bone riders';
                                            }

                                            IntermentDetailsList.push({
                                                DateOfBirth: v.DateOfBirth,
                                                DateOfDeath: v.DateOfDeath,
                                                DateOfInterment: v.DateOfInterment,
                                                IntermentBodyType: IntermentBodyType.toUpperCase(),
                                                IntermentRemarks: v.IntermentRemarks,
                                                IsSeniorCitizen: v.IsSeniorCitizen,
                                                NameOfDeceased: v.NameOfDeceased,
                                                Index: i,
                                            });

                                            HasFirstInterment = v.FirstInterment;
                                        });


                                        this.HasFirstInterment = HasFirstInterment;
                                        this.IntermentDetails = IntermentDetailsList;


                                        var SecondIntermentDetails = response.data[1].IntermentDetails;
                                        var SecondIntermentDetailsList = [];
                                        var HasSecondInterment;
                                        $.each(SecondIntermentDetails, function (i, v) {

                                            //Set interment body type description
                                            var IntermentBodyType;
                                            if (v.IntermentBodyType == 'B') {
                                                IntermentBodyType = 'bone';
                                            }
                                            else if (v.IntermentBodyType == 'BB') {
                                                IntermentBodyType = 'bone interment with 1 bone rider';
                                            }
                                            else if (v.IntermentBodyType == 'BBB') {
                                                IntermentBodyType = 'bone interment with 2 bone riders';
                                            }
                                            else if (v.IntermentBodyType == 'F') {
                                                IntermentBodyType = 'full body';
                                            }
                                            else if (v.IntermentBodyType == 'FB') {
                                                IntermentBodyType = 'fullbody with 1 bone rider';
                                            }
                                            else if (v.IntermentBodyType == 'FBB') {
                                                IntermentBodyType = 'fullbody with 2 bone riders';
                                            }

                                            SecondIntermentDetailsList.push({
                                                DateOfBirth: v.DateOfBirth,
                                                DateOfDeath: v.DateOfDeath,
                                                DateOfInterment: v.DateOfInterment,
                                                IntermentBodyType: IntermentBodyType.toUpperCase(),
                                                IntermentRemarks: v.IntermentRemarks,
                                                IsSeniorCitizen: v.IsSeniorCitizen,
                                                NameOfDeceased: v.NameOfDeceased,
                                                Index: i,
                                            });


                                            HasSecondInterment = v.SecondInterment;
                                        });

                                        this.HasSecondInterment = HasSecondInterment;
                                        this.SecondIntermentDetails = SecondIntermentDetailsList;
                                    }
                                });
                        }
                    });
            },
            ViewIntermentInfo: function (intermentIndex, placing) {
                if (placing == "FIRST") {
                    this.SelectedIntermentDetails = this.IntermentDetails[intermentIndex];
                }
                else {
                    this.SelectedIntermentDetails = this.SecondIntermentDetails[intermentIndex];
                }
            },
            GetProvince: function () {
                axios.get(this.APIURL + 'api/Reference/GetProvince?id=' + ProvinceIdKey +'&projectCode=HO')
                    .then(response => {
                        this.Province = response.data.Description;
                    });
            },
            GetTown: function () {
                axios.get(this.APIURL + 'api/Reference/GetTownOrCity?id=' + TownIdKey +'&projectCode=HO')
                    .then(response => {
                        this.Town = response.data.Description;
                    });
            },
            SendInquiry: function () {
                var IsValid = true;

                if (!app.stringNotNullorEmpty(this.ContactUs.FirstName)) {
                    this.ContactUsErrorModel.FirstName = 'First name field is required.';
                    IsValid = false;
                }
                else {
                    this.ContactUsErrorModel.FirstName = '';
                }

                if (!app.stringNotNullorEmpty(this.ContactUs.MiddleName)) {
                    this.ContactUsErrorModel.MiddleName = 'Middle name field is required.';
                    IsValid = false;
                }
                else {
                    this.ContactUsErrorModel.MiddleName = '';
                }

                if (!app.stringNotNullorEmpty(this.ContactUs.LastName)) {
                    this.ContactUsErrorModel.LastName = 'Last name field is required.';
                    IsValid = false;
                }
                else {
                    this.ContactUsErrorModel.LastName = '';
                }

                if (!app.stringNotNullorEmpty(this.ContactUs.MobileNumber)) {
                    this.ContactUsErrorModel.MobileNumber = 'Mobile number field is required.';
                    IsValid = false;
                }
                else {
                    this.ContactUsErrorModel.MobileNumber = '';
                }

                if (!app.stringNotNullorEmpty(this.ContactUs.EmailAddress)) {
                    this.ContactUsErrorModel.EmailAddress = 'Email address field is required.';
                    IsValid = false;
                }
                else {
                    this.ContactUsErrorModel.EmailAddress = '';
                }

                if (!app.stringNotNullorEmpty(this.ContactUs.Message)) {
                    this.ContactUsErrorModel.Message = 'Message field is required.';
                    IsValid = false;
                }
                else {
                    this.ContactUsErrorModel.Message = '';
                }


                if (IsValid) {

                    var param = {
                        Project: this.Project,
                        PurchaseAgreementNumber: this.ContractDetails.PANo,
                        HasCustomerPortal: true,
                        Username: userUN,
                        Name: this.ContactUs.FirstName + " " + this.ContactUs.MiddleName + " " + this.ContactUs.LastName,
                        Email: this.ContactUs.EmailAddress,
                        ContactNo: this.ContactUs.MobileNumber,
                        Message: this.ContactUs.Message,
                    }

                    axios.post('../../api/Transaction/SendInquiry', param)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                appNotifier.Show('success', 'Request For Update', 'Request submitted! Please wait for 24 up to 48 hours for the update.');
                                $('#RequestForUpdate').modal('toggle');
                                this.ClearValues();
                            }
                            else {
                                appNotifier.Show('error', 'Request For Update', response.data.Messages);                                $('#RequestForUpdate').modal('toggle');
                                $('#RequestForUpdate').modal('toggle');
                                this.ClearValues();
                            }
                        });
                }
            },
            GetSelectedDate: function (date) {
                this.SelectedDate = date;
            },
            GetSelectedTime: function (Id) {
                var time = Id;
                var startTime;
                var endTime;
                $.each(this.TimeSlot, function (i, v) {
                    if (v.Id == time) {
                        time = moment(v.StartTime, 'HH:mm').format('h:mm a') + " - " + moment(v.EndTime, 'HH:mm').format('h:mm a');
                        startTime = v.StartTime;
                        endTime = v.EndTime;
                        return false;
                    }
                });
                console.log(time);
                this.BookingSummary.SelectedTimeSlot = time;
                this.ContractDetails.TimeOfAppointment = startTime;
                this.ContractDetails.EndTimeOfAppointment = endTime;
            },
            GetIntermentType: function () {
                if (this.IntermentType == "STANDARD_INTERMENT") {
                    this.BookingSummary.IntermentType = "Standard Interment";
                }
                else if (this.IntermentType == "PREMIUM_INTERMENT") {
                    this.BookingSummary.IntermentType = "Premium Interment";
                }
            },
            GetTotalDeceased: function () {
                var bodyType = this.ContractDetails.MainIntermentBodyType;
                var rider = this.ContractDetails.Rider;

                this.HasFirstDeceased = true;
                this.HasSecondDeceased = false;
                this.HasThirdDeceased = false;
                this.HasFourthDeceased = false;
                this.HasFifthDeceased = false;
                this.HasSixthDeceased = false;

                
                if (bodyType == "1FR" && rider == "1") {
                    this.HasSecondDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "F";
                    this.ContractDetails.SelectedBodyType = "FB";
                }
                else if (bodyType == "1FR" && rider == "2") {
                    this.HasSecondDeceased = true;
                    this.HasThirdDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "F";
                    this.ContractDetails.SelectedBodyType = "FBB";
                }

                if (bodyType == "1BR" && rider == "1") {
                    this.HasSecondDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "B";
                    this.ContractDetails.SelectedBodyType = "BB";
                }
                else if (bodyType == "1BR" && rider == "2") {
                    this.HasSecondDeceased = true;
                    this.HasThirdDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "B";
                    this.ContractDetails.SelectedBodyType = "BBB";
                }
                else if (bodyType == "1BR" && rider == "3") {
                    this.HasSecondDeceased = true;
                    this.HasThirdDeceased = true;
                    this.HasFourthDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "B";
                    this.ContractDetails.SelectedBodyType = "BBB";
                }
                else if (bodyType == "1BR" && rider == "4") {
                    this.HasSecondDeceased = true;
                    this.HasThirdDeceased = true;
                    this.HasFourthDeceased = true;
                    this.HasFifthDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "B";
                    this.ContractDetails.SelectedBodyType = "BBB";
                }
                else if (bodyType == "1BR" && rider == "5") {
                    this.HasSecondDeceased = true;
                    this.HasThirdDeceased = true;
                    this.HasFourthDeceased = true;
                    this.HasFifthDeceased = true;
                    this.HasSixthDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "B";
                    this.ContractDetails.SelectedBodyType = "BBB";
                }

                if (bodyType == "1AR" && rider == "1") {
                    this.HasSecondDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "A";
                    this.ContractDetails.SelectedBodyType = "AB";
                }
                else if (bodyType == "1AR" && rider == "2") {
                    this.HasSecondDeceased = true;
                    this.HasThirdDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "A";
                    this.ContractDetails.SelectedBodyType = "ABB";
                }
                else if (bodyType == "1AR" && rider == "3") {
                    this.HasSecondDeceased = true;
                    this.HasThirdDeceased = true;
                    this.HasFourthDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "A";
                    this.ContractDetails.SelectedBodyType = "ABB";
                }
                else if (bodyType == "1AR" && rider == "4") {
                    this.HasSecondDeceased = true;
                    this.HasThirdDeceased = true;
                    this.HasFourthDeceased = true;
                    this.HasFifthDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "A";
                    this.ContractDetails.SelectedBodyType = "ABB";
                }
                else if (bodyType == "1AR" && rider == "5") {
                    this.HasSecondDeceased = true;
                    this.HasThirdDeceased = true;
                    this.HasFourthDeceased = true;
                    this.HasFifthDeceased = true;
                    this.HasSixthDeceased = true;
                    this.IntermentAppointmentDetails.IntermentBodyType = "A";
                    this.ContractDetails.SelectedBodyType = "ABB";
                }


            },
            GetMainIntermentBodyType: function () {         
                if (this.ContractDetails.MainIntermentBodyType == "1F") {
                    this.HasFirstDeceased = true;
                    this.HasSecondDeceased = false;
                    this.HasThirdDeceased = false;
                    this.HasFourthDeceased = false;
                    this.HasFifthDeceased = false;
                    this.HasSixthDeceased = false;
                    this.IntermentAppointmentDetails.IntermentBodyType = "F";
                    this.ContractDetails.SelectedBodyType = "F";
                }
                else if (this.ContractDetails.MainIntermentBodyType == "1B") {
                    this.HasFirstDeceased = true;
                    this.HasSecondDeceased = false;
                    this.HasThirdDeceased = false;
                    this.HasFourthDeceased = false;
                    this.HasFifthDeceased = false;
                    this.HasSixthDeceased = false;
                    this.IntermentAppointmentDetails.IntermentBodyType = "B";
                    this.ContractDetails.SelectedBodyType = "B";
                }
                else if (this.ContractDetails.MainIntermentBodyType == "1A") {
                    this.HasFirstDeceased = true;
                    this.HasSecondDeceased = false;
                    this.HasThirdDeceased = false;
                    this.HasFourthDeceased = false;
                    this.HasFifthDeceased = false;
                    this.HasSixthDeceased = false;
                    this.IntermentAppointmentDetails.IntermentBodyType = "A";
                    this.ContractDetails.SelectedBodyType = "A";
                }

                if (this.ContractDetails.MainIntermentBodyType == "1FR") {
                    this.IntermentAppointmentDetails.IntermentBodyType = "F";
                }
                else if (this.ContractDetails.MainIntermentBodyType == "1BR") {
                    this.IntermentAppointmentDetails.IntermentBodyType = "B";
                }
                else if (this.ContractDetails.MainIntermentBodyType == "1AR") {
                    this.IntermentAppointmentDetails.IntermentBodyType = "A";
                }
            },
            GetIntermentBodyType: function () {
                var IntermentBodyType;

                if (this.IntermentAppointmentDetails.IntermentBodyType == 'B') {
                    IntermentBodyType = 'Bone';
                }
                else if (this.IntermentAppointmentDetails.IntermentBodyType == 'A') {
                    IntermentBodyType = 'Ash';
                }
                else if (this.IntermentAppointmentDetails.IntermentBodyType == 'BB') {
                    IntermentBodyType = 'Bone Interment with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails.IntermentBodyType == 'BBB') {
                    IntermentBodyType = 'Bone Interment with 2 Bone Riders';
                }
                else if (this.IntermentAppointmentDetails.IntermentBodyType == 'F') {
                    IntermentBodyType = 'Full Body';
                }
                else if (this.IntermentAppointmentDetails.IntermentBodyType == 'FB') {
                    IntermentBodyType = 'Full Body with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails.IntermentBodyType == 'FBB') {
                    IntermentBodyType = 'Full Body with 2 Bone Riders';
                }

                this.BookingSummary.IntermentBodyType = IntermentBodyType;
            },
            GetIntermentBodyType2: function () {
                var IntermentBodyType;

                if (this.IntermentAppointmentDetails2.IntermentBodyType == 'B') {
                    IntermentBodyType = 'Bone';
                }
                else if (this.IntermentAppointmentDetails2.IntermentBodyType == 'A') {
                    IntermentBodyType = 'Ash';
                }
                else if (this.IntermentAppointmentDetails2.IntermentBodyType == 'BB') {
                    IntermentBodyType = 'Bone Interment with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails2.IntermentBodyType == 'BBB') {
                    IntermentBodyType = 'Bone Interment with 2 Bone Riders';
                }
                else if (this.IntermentAppointmentDetails2.IntermentBodyType == 'F') {
                    IntermentBodyType = 'Full Body';
                }
                else if (this.IntermentAppointmentDetails2.IntermentBodyType == 'FB') {
                    IntermentBodyType = 'Full Body with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails2.IntermentBodyType == 'FBB') {
                    IntermentBodyType = 'Full Body with 2 Bone Riders';
                }

                this.BookingSummary.IntermentBodyType2 = IntermentBodyType;
            },
            GetIntermentBodyType3: function () {
                var IntermentBodyType;

                if (this.IntermentAppointmentDetails3.IntermentBodyType == 'B') {
                    IntermentBodyType = 'Bone';
                }
                else if (this.IntermentAppointmentDetails3.IntermentBodyType == 'A') {
                    IntermentBodyType = 'Ash';
                }
                else if (this.IntermentAppointmentDetails3.IntermentBodyType == 'BB') {
                    IntermentBodyType = 'Bone Interment with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails3.IntermentBodyType == 'BBB') {
                    IntermentBodyType = 'Bone Interment with 2 Bone Riders';
                }
                else if (this.IntermentAppointmentDetails3.IntermentBodyType == 'F') {
                    IntermentBodyType = 'Full Body';
                }
                else if (this.IntermentAppointmentDetails3.IntermentBodyType == 'FB') {
                    IntermentBodyType = 'Full Body with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails3.IntermentBodyType == 'FBB') {
                    IntermentBodyType = 'Full Body with 2 Bone Riders';
                }

                this.BookingSummary.IntermentBodyType2 = IntermentBodyType;
            },
            GetIntermentBodyType4: function () {
                var IntermentBodyType;

                if (this.IntermentAppointmentDetails4.IntermentBodyType == 'B') {
                    IntermentBodyType = 'Bone';
                }
                else if (this.IntermentAppointmentDetails4.IntermentBodyType == 'A') {
                    IntermentBodyType = 'Ash';
                }
                else if (this.IntermentAppointmentDetails4.IntermentBodyType == 'BB') {
                    IntermentBodyType = 'Bone Interment with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails4.IntermentBodyType == 'BBB') {
                    IntermentBodyType = 'Bone Interment with 2 Bone Riders';
                }
                else if (this.IntermentAppointmentDetails4.IntermentBodyType == 'F') {
                    IntermentBodyType = 'Full Body';
                }
                else if (this.IntermentAppointmentDetails4.IntermentBodyType == 'FB') {
                    IntermentBodyType = 'Full Body with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails4.IntermentBodyType == 'FBB') {
                    IntermentBodyType = 'Full Body with 2 Bone Riders';
                }

                this.BookingSummary.IntermentBodyType2 = IntermentBodyType;
            },

            GetIntermentBodyType5: function () {
                var IntermentBodyType;

                if (this.IntermentAppointmentDetails5.IntermentBodyType == 'B') {
                    IntermentBodyType = 'Bone';
                }
                else if (this.IntermentAppointmentDetails5.IntermentBodyType == 'A') {
                    IntermentBodyType = 'Ash';
                }
                else if (this.IntermentAppointmentDetails5.IntermentBodyType == 'BB') {
                    IntermentBodyType = 'Bone Interment with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails5.IntermentBodyType == 'BBB') {
                    IntermentBodyType = 'Bone Interment with 2 Bone Riders';
                }
                else if (this.IntermentAppointmentDetails5.IntermentBodyType == 'F') {
                    IntermentBodyType = 'Full Body';
                }
                else if (this.IntermentAppointmentDetails5.IntermentBodyType == 'FB') {
                    IntermentBodyType = 'Full Body with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails5.IntermentBodyType == 'FBB') {
                    IntermentBodyType = 'Full Body with 2 Bone Riders';
                }

                this.BookingSummary.IntermentBodyType2 = IntermentBodyType;
            },

            GetIntermentBodyType6: function () {
                var IntermentBodyType;

                if (this.IntermentAppointmentDetails6.IntermentBodyType == 'B') {
                    IntermentBodyType = 'Bone';
                }
                else if (this.IntermentAppointmentDetails6.IntermentBodyType == 'A') {
                    IntermentBodyType = 'Ash';
                }
                else if (this.IntermentAppointmentDetails6.IntermentBodyType == 'BB') {
                    IntermentBodyType = 'Bone Interment with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails6.IntermentBodyType == 'BBB') {
                    IntermentBodyType = 'Bone Interment with 2 Bone Riders';
                }
                else if (this.IntermentAppointmentDetails6.IntermentBodyType == 'F') {
                    IntermentBodyType = 'Full Body';
                }
                else if (this.IntermentAppointmentDetails6.IntermentBodyType == 'FB') {
                    IntermentBodyType = 'Full Body with 1 Bone Rider';
                }
                else if (this.IntermentAppointmentDetails6.IntermentBodyType == 'FBB') {
                    IntermentBodyType = 'Full Body with 2 Bone Riders';
                }

                this.BookingSummary.IntermentBodyType2 = IntermentBodyType;
            },


            GetIntermentTimeSlot: function () {
                var dayId = 0;
                axios.get('../../api/Transaction/GetIntermentScehduleListByProjectDaysAvailability?projectCode=' + this.Project + '&daysId=' + dayId + '&days=' + this.PickedDay + '&selectedDate=' + $("#SelectedDate").val())
                    .then(response => {
                        this.SelectedDate = moment($("#SelectedDate").val()).format('LL');
                        this.SelectedTimeSlot = "";

                        this.IntermentAppointmentDetails.DateOfInterment = moment($("#SelectedDate").val()).format('L');
                        this.IntermentAppointmentDetails2.DateOfInterment = moment($("#SelectedDate").val()).format('L');
                        this.IntermentAppointmentDetails3.DateOfInterment = moment($("#SelectedDate").val()).format('L');
                        this.IntermentAppointmentDetails4.DateOfInterment = moment($("#SelectedDate").val()).format('L');
                        this.IntermentAppointmentDetails5.DateOfInterment = moment($("#SelectedDate").val()).format('L');
                        this.IntermentAppointmentDetails6.DateOfInterment = moment($("#SelectedDate").val()).format('L');

                        if (app.notNullOrUndefined(response.data)) {
                            var timeSlot = [];
                            $.each(response.data, function (i, v) {
                                timeSlot.push({
                                    Id: v.Id,
                                    ProjectCode: v.ProjectCode,
                                    Day: v.Day,
                                    StartTime: v.StartTime,
                                    EndTime: v.EndTime,
                                    IsAvailable: v.IsAvailable,
                                    TimeStart: v.StartTime.substring(0, 2),
                                });
                            });
                            timeSlot.sort((a, b) => a.TimeStart - b.TimeStart);

                            this.TimeSlot = timeSlot;
                        }
                    });
            },
            AddAnotherDeceased: function () {
                this.DeceasedCount = this.DeceasedCount + 1;
                if (this.DeceasedCount == 2) {
                    this.HasSecondDeceased = true;
                }
                if (this.DeceasedCount == 3) {
                    this.HasThirdDeceased = true;
                }
                setTimeout(function () {
                    $('.date').datepicker({
                        changeMonth: true,
                        changeYear: true,
                    });
                }, 200);
            },
            RemoveDeceased: function () {
                if (this.DeceasedCount == 2) {
                    this.HasSecondDeceased = false;
                }
                if (this.DeceasedCount == 3) {
                    this.HasThirdDeceased = false;
                }
                this.DeceasedCount = this.DeceasedCount - 1;
            },
            CheckIntermentService: function () {
                var project = this.Project;

                axios.get('../../api/Transaction/GetReferenceByReferenceType?referenceTypeCode=INTERMENT_STANDARD')
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            var hasStandardInterment = false;
                            $.each(response.data, function (i, v) {
                                if (v.Name == project) {
                                    hasStandardInterment = true;
                                    return false;
                                }
                            });

                            this.HasStandardInterment = hasStandardInterment;
                        }
                    });


                axios.get('../../api/Transaction/GetReferenceByReferenceType?referenceTypeCode=INTERMENT_PREMIUM')
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            var hasPremiumInterment = false;
                            $.each(response.data, function (i, v) {
                                if (v.Name == project) {
                                    hasPremiumInterment = true;
                                    return false;
                                }
                            });
                            this.HasPremiumInterment = hasPremiumInterment;
                        }
                    });

            },
        },

        mounted: function () {
            //LIVE NOTIFICATION
            // Connect to the SignalR hub
            var notificationHub = $.connection.notificationHub;

            // Set up the client-side function to handle notifications
            const self = this;
            notificationHub.client.receiveNotification = function (isSuccess, messageNotification) {
                if (isSuccess) {
                    if (self.CurrentMonth == moment().format('YYYY-MM-DD')) {
                        self.GetAppointmentByProjectCode();
                    }
                    else {
                        self.GetAppointmentByProjectCodeMonth();
                    }
                }
            };

            $('#theprogressbar').attr('aria-valuenow', this.CurrentProgress).css('width', this.CurrentProgress + '%');

            this.GetProjects();


            // Get current date
            const currentDate = new Date();
            const minDate = new Date(currentDate.getFullYear() - 100, currentDate.getMonth(), currentDate.getDate());
            const maxDate = new Date(currentDate.getFullYear() + 1, currentDate.getMonth(), currentDate.getDate());

            $('.date').datepicker({
                minDate: minDate,
                maxDate: maxDate,
                defaultDate: new Date(),
                changeMonth: true,
                changeYear: true,
                yearRange: "c-100:c+1",
                dateFormat: "mm/dd/yy", // Set the date format to YYYY-MM-DD
            });

            $('#appointmentDate').datepicker({
                minDate: minDate,
                maxDate: maxDate,
                defaultDate: new Date(),
                changeMonth: true,
                changeYear: true,
                yearRange: "c-100:c+1",
                dateFormat: "mm/dd/yy", // Set the date format to YYYY-MM-DD
            });

            $('#DateOfBirth').datepicker({
                minDate: minDate,
                maxDate: maxDate,
                defaultDate: new Date(),
                changeMonth: true,
                changeYear: true,
                yearRange: "c-100:c+1",
                dateFormat: "mm/dd/yy", // Set the date format to YYYY-MM-DD
            });

            $('#dateOfDeath').datepicker({
                minDate: minDate,
                maxDate: maxDate,
                defaultDate: new Date(),
                changeMonth: true,
                changeYear: true,
                yearRange: "c-100:c+1",
                dateFormat: "mm/dd/yy", // Set the date format to YYYY-MM-DD
            });

            $('#dateOfInterment').datepicker({
                minDate: minDate,
                maxDate: maxDate,
                defaultDate: new Date(),
                changeMonth: true,
                changeYear: true,
                yearRange: "c-100:c+1",
                dateFormat: "mm/dd/yy", // Set the date format to YYYY-MM-DD
            });
            $(document).on('click', '#NextButton', function () {
                self.GetAppointmentByProjectCodeMonth("next");
            });
            $(document).on('click', '#PreviousButton', function () {
                self.GetAppointmentByProjectCodeMonth("previous");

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

    //For Deceased #1
    $('#DateOfInterment').change(function () {
        var val = $(this).val();
        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val)) {
            model.IntermentAppointmentDetails.DateOfInterment = $('#DateOfInterment').val();
        }
    })


    $('#DateOfBirth').change(function () {
        model.IntermentAppointmentDetails.DateOfBirth = $('#DateOfBirth').val();
        var val = $(this).val();
        var dateOfDeath = $('#DateOfDeath').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfDeath) && app.notNullOrUndefined(dateOfDeath)) {
            var age = moment(dateOfDeath).diff(moment(val), 'years');

            model.IntermentAppointmentDetails.MarbleDate = moment(val).format('LL') + ' - ' + moment(dateOfDeath).format('LL');
            model.IntermentAppointmentDetails.Age = age;
        } else {
            model.IntermentAppointmentDetails.Age = 0;
            model.IntermentAppointmentDetails.MarbleDate = '';
        }
    })

    $('#DateOfDeath').change(function () {
        model.IntermentAppointmentDetails.DateOfDeath = $('#DateOfDeath').val();
        var val = $(this).val();
        var dateOfBirth = $('#DateOfBirth').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfBirth) && app.notNullOrUndefined(dateOfBirth)) {
            var age = moment(val).diff(moment(dateOfBirth), 'years');

            model.IntermentAppointmentDetails.MarbleDate = moment(dateOfBirth).format('LL') + ' - ' + moment(val).format('LL');
            model.IntermentAppointmentDetails.Age = age;
        } else {
            model.IntermentAppointmentDetails.Age = 0;
            model.IntermentAppointmentDetails.MarbleDate = '';
        }
    })

    //For Deceased #2
    $('#DateOfInterment2').change(function () {
        var val = $(this).val();
        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val)) {
            model.IntermentAppointmentDetails2.DateOfInterment = $('#DateOfInterment2').val();
        }
    })

    $('#DateOfBirth2').change(function () {
        model.IntermentAppointmentDetails2.DateOfBirth = $('#DateOfBirth2').val();
        var val = $(this).val();
        var dateOfDeath = $('#DateOfDeath2').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfDeath) && app.notNullOrUndefined(dateOfDeath)) {
            var age = moment(dateOfDeath).diff(moment(val), 'years');

            model.IntermentAppointmentDetails2.MarbleDate = moment(val).format('LL') + ' - ' + moment(dateOfDeath).format('LL');
            model.IntermentAppointmentDetails2.Age = age;
        } else {
            model.IntermentAppointmentDetails2.Age = 0;
            model.IntermentAppointmentDetails2.MarbleDate = '';
        }
    })

    $('#DateOfDeath2').change(function () {
        model.IntermentAppointmentDetails2.DateOfDeath = $('#DateOfDeath2').val();
        var val = $(this).val();
        var dateOfBirth = $('#DateOfBirth2').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfBirth) && app.notNullOrUndefined(dateOfBirth)) {
            var age = moment(val).diff(moment(dateOfBirth), 'years');

            model.IntermentAppointmentDetails2.MarbleDate = moment(dateOfBirth).format('LL') + ' - ' + moment(val).format('LL');
            model.IntermentAppointmentDetails2.Age = age;
        } else {
            model.IntermentAppointmentDetails2.Age = 0;
            model.IntermentAppointmentDetails2.MarbleDate = '';
        }
    })

    //For Deceased #3
    $('#DateOfInterment3').change(function () {
        var val = $(this).val();
        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val)) {
            model.IntermentAppointmentDetails3.DateOfInterment = $('#DateOfInterment3').val();
        }
    })

    $('#DateOfBirth3').change(function () {
        model.IntermentAppointmentDetails3.DateOfBirth = $('#DateOfBirth3').val();
        var val = $(this).val();
        var dateOfDeath = $('#DateOfDeath3').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfDeath) && app.notNullOrUndefined(dateOfDeath)) {
            var age = moment(dateOfDeath).diff(moment(val), 'years');

            model.IntermentAppointmentDetails3.MarbleDate = moment(val).format('LL') + ' - ' + moment(dateOfDeath).format('LL');
            model.IntermentAppointmentDetails3.Age = age;
        } else {
            model.IntermentAppointmentDetails3.Age = 0;
            model.IntermentAppointmentDetails3.MarbleDate = '';
        }
    })

    $('#DateOfDeath3').change(function () {
        model.IntermentAppointmentDetails3.DateOfDeath = $('#DateOfDeath3').val();
        var val = $(this).val();
        var dateOfBirth = $('#DateOfBirth3').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfBirth) && app.notNullOrUndefined(dateOfBirth)) {
            var age = moment(val).diff(moment(dateOfBirth), 'years');

            model.IntermentAppointmentDetails3.MarbleDate = moment(dateOfBirth).format('LL') + ' - ' + moment(val).format('LL');
            model.IntermentAppointmentDetails3.Age = age;
        } else {
            model.IntermentAppointmentDetails3.Age = 0;
            model.IntermentAppointmentDetails3.MarbleDate = '';
        }
    })

    //For Deceased #4
    $('#DateOfInterment4').change(function () {
        var val = $(this).val();
        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val)) {
            model.IntermentAppointmentDetails4.DateOfInterment = $('#DateOfInterment4').val();
        }
    })

    $('#DateOfBirth4').change(function () {
        model.IntermentAppointmentDetails4.DateOfBirth = $('#DateOfBirth4').val();
        var val = $(this).val();
        var dateOfDeath = $('#DateOfDeath4').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfDeath) && app.notNullOrUndefined(dateOfDeath)) {
            var age = moment(dateOfDeath).diff(moment(val), 'years');

            model.IntermentAppointmentDetails4.MarbleDate = moment(val).format('LL') + ' - ' + moment(dateOfDeath).format('LL');
            model.IntermentAppointmentDetails4.Age = age;
        } else {
            model.IntermentAppointmentDetails4.Age = 0;
            model.IntermentAppointmentDetails4.MarbleDate = '';
        }
    })

    $('#DateOfDeath4').change(function () {
        model.IntermentAppointmentDetails4.DateOfDeath = $('#DateOfDeath4').val();
        var val = $(this).val();
        var dateOfBirth = $('#DateOfBirth4').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfBirth) && app.notNullOrUndefined(dateOfBirth)) {
            var age = moment(val).diff(moment(dateOfBirth), 'years');

            model.IntermentAppointmentDetails4.MarbleDate = moment(dateOfBirth).format('LL') + ' - ' + moment(val).format('LL');
            model.IntermentAppointmentDetails4.Age = age;
        } else {
            model.IntermentAppointmentDetails4.Age = 0;
            model.IntermentAppointmentDetails4.MarbleDate = '';
        }
    })


    //For Deceased #5
    $('#DateOfInterment5').change(function () {
        var val = $(this).val();
        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val)) {
            model.IntermentAppointmentDetails5.DateOfInterment = $('#DateOfInterment5').val();
        }
    })

    $('#DateOfBirth5').change(function () {
        model.IntermentAppointmentDetails5.DateOfBirth = $('#DateOfBirth5').val();
        var val = $(this).val();
        var dateOfDeath = $('#DateOfDeath5').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfDeath) && app.notNullOrUndefined(dateOfDeath)) {
            var age = moment(dateOfDeath).diff(moment(val), 'years');

            model.IntermentAppointmentDetails5.MarbleDate = moment(val).format('LL') + ' - ' + moment(dateOfDeath).format('LL');
            model.IntermentAppointmentDetails5.Age = age;
        } else {
            model.IntermentAppointmentDetails5.Age = 0;
            model.IntermentAppointmentDetails5.MarbleDate = '';
        }
    })

    $('#DateOfDeath5').change(function () {
        model.IntermentAppointmentDetails5.DateOfDeath = $('#DateOfDeath5').val();
        var val = $(this).val();
        var dateOfBirth = $('#DateOfBirth5').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfBirth) && app.notNullOrUndefined(dateOfBirth)) {
            var age = moment(val).diff(moment(dateOfBirth), 'years');

            model.IntermentAppointmentDetails5.MarbleDate = moment(dateOfBirth).format('LL') + ' - ' + moment(val).format('LL');
            model.IntermentAppointmentDetails5.Age = age;
        } else {
            model.IntermentAppointmentDetails5.Age = 0;
            model.IntermentAppointmentDetails5.MarbleDate = '';
        }
    })


    //For Deceased #6
    $('#DateOfInterment6').change(function () {
        var val = $(this).val();
        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val)) {
            model.IntermentAppointmentDetails6.DateOfInterment = $('#DateOfInterment6').val();
        }
    })

    $('#DateOfBirth6').change(function () {
        model.IntermentAppointmentDetails6.DateOfBirth = $('#DateOfBirth6').val();
        var val = $(this).val();
        var dateOfDeath = $('#DateOfDeath6').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfDeath) && app.notNullOrUndefined(dateOfDeath)) {
            var age = moment(dateOfDeath).diff(moment(val), 'years');

            model.IntermentAppointmentDetails6.MarbleDate = moment(val).format('LL') + ' - ' + moment(dateOfDeath).format('LL');
            model.IntermentAppointmentDetails6.Age = age;
        } else {
            model.IntermentAppointmentDetails6.Age = 0;
            model.IntermentAppointmentDetails6.MarbleDate = '';
        }
    })

    $('#DateOfDeath6').change(function () {
        model.IntermentAppointmentDetails6.DateOfDeath = $('#DateOfDeath6').val();
        var val = $(this).val();
        var dateOfBirth = $('#DateOfBirth6').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfBirth) && app.notNullOrUndefined(dateOfBirth)) {
            var age = moment(val).diff(moment(dateOfBirth), 'years');

            model.IntermentAppointmentDetails6.MarbleDate = moment(dateOfBirth).format('LL') + ' - ' + moment(val).format('LL');
            model.IntermentAppointmentDetails6.Age = age;
        } else {
            model.IntermentAppointmentDetails6.Age = 0;
            model.IntermentAppointmentDetails6.MarbleDate = '';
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



            if (!app.stringNotNullorEmpty(contractDetails.DeceasedFirstName)) {
                errorModel.DeceasedFirstName = 'First name of deceased is required.';
                isValid = false;
            } else {
                errorModel.DeceasedFirstName = '';
            }
            if (!app.stringNotNullorEmpty(contractDetails.DeceasedMiddleName)) {
                errorModel.DeceasedMiddleName = 'Middle name of deceased is required.';
                isValid = false;
            } else {
                errorModel.DeceasedMiddleName = '';
            }
            if (!app.stringNotNullorEmpty(contractDetails.DeceasedLastName)) {
                errorModel.DeceasedLastName = 'Last name of deceased is required.';
                isValid = false;
            } else {
                errorModel.DeceasedLastName = '';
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