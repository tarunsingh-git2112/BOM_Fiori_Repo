sap.ui.define([
        "sap/ui/core/mvc/Controller",
        "sap/m/MessageBox",
        "sap/m/Dialog",
        "sap/m/Label",
        "sap/m/Text",
        "sap/m/Input",
        "sap/m/Button",
        "sap/m/library"
    ],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, MessageBox, Dialog, Label, Text, Input, Button, MobileLibrary) {
        "use strict";

        return Controller.extend("zstrikeapp.controller.Strike", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('Strike').attachPatternMatched(this._onObjectMatched, this);
                this.str = "";
                var ParticipateModel = new sap.ui.model.json.JSONModel();
                ParticipateModel.setData([]);
                ParticipateModel.setData([{
                        "Text": "All",
                        "key": "01"
                    },
                    {
                        "Text": "Few",
                        "key": "02"
                    }
                ]);
                this.getView().setModel(ParticipateModel, "ParticipateModel");
            },

            onPressNavbutton: function () {
                this.getView().byId("idparticipateselect").setSelectedKey("01");
                this.getView().byId("idHbox").setVisible(false);
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("StrikeTable");
            },

            _onObjectMatched: function (oEvent) {
                var PerId = Number(oEvent.getParameter('arguments').EMPID).toString();
                var name = oEvent.getParameter('arguments').Strikename;
                var Type = oEvent.getParameter('arguments').type;
                var ouser = sap.ui.getCore().getModel("OuserModel").getData()[0].oUser;
                name = encodeURIComponent(name.trim());
                this.sname = name;
                this.Strikename = encodeURIComponent(name.trim());
                var User = PerId;
                this.oUser = ouser;
                this.self = PerId;
                this.switchuser = "";
                if (Type === "Plan") {
                    this.getView().byId("idsubmit").setVisible(true);
                    this.getView().byId("idupdate").setVisible(false);
                    this.getView().byId("idcacel").setVisible(false);
                } else {
                    this.getView().byId("idsubmit").setVisible(false);
                    this.getView().byId("idupdate").setVisible(true);
                    this.getView().byId("idcacel").setVisible(true);
                }
                var DateModel = new sap.ui.model.json.JSONModel();

                DateModel.setData([]);
                this.getView().setModel(DateModel, "DateModel");
                this._onGetDetails(this.oUser, User, name);
            },

            onCancelPress: function () {
                var that = this;
                sap.m.MessageBox.warning(
                    "Are you sure want to Cancel Strike ?", {
                        title: "Warning",
                        actions: [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                        onClose: function (oAction) {
                            if (oAction === "YES") {
                                that.onCalldelete();
                            }
                        }
                    });
            },

            onAfterRendering: function () {
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    var sPernr = fnGetuser.substring(2, 7);
                    var User = sPernr;
                    var oUser = "";
                } else {
                    var User = "";
                    var oUser = "";
                }
            },
            handlePartchange: function (oEvent) {
                var key = oEvent.getSource().getSelectedKey();
                if (key === "01") {
                    this.getView().byId("idHbox").setVisible(false);
                } else {
                    this.getView().byId("idHbox").setVisible(true);
                }

                var array = [];
                var text;
                var startDate = this.getView().byId("idStartDate").getDateValue();
                var endDate = this.getView().byId("idEndDate").getDateValue();
                var getDateArray = function (start, end) {
                    var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "dd.MM.yyyy"
                    });
                    var arr = new Array();
                    var dt = new Date(start);
                    while (dt <= end) {
                        arr.push(new Date(dt));
                        dt.setDate(dt.getDate() + 1);
                    }
                    for (var i in arr) {
                        text = oDateTimeInstance.format(arr[i]);
                        array.push({
                            value: text
                        });
                    }
                    // return arr;
                }
                var dateArr = getDateArray(startDate, endDate);
                this.getView().getModel("DateModel").setData(array);
            },
            _onGetDetails(switchuser, self, name) {
                this.getView().getModel().read("/strikeSet(Pernr='" + self + "',Strikename='" + name + "',OtherPernr='" + switchuser + "')", {

                    success: function (oData, response) {
                        var sarray = [];
                        var text;
                        var that = this;
                        this.array = [];
                        this.array.push(oData);
                        this.array[0].OtherPernr = this.oUser;
                        this.getView().byId("idEmpApptext").setText("Name :" + oData.Ename);
                        this.getView().byId("idEmpApptextsnapped").setText(oData.Ename);
                        this.getView().byId("idempAppId").setText(Number(oData.Pernr).toString());
                        this.getView().byId("idBankBranchCode").setText(oData.ZbranchText + " (" + oData.Branch + ")");
                        this.getView().byId("idDesignation").setText(oData.CadreText + " (" + oData.Zzone + ")");
                        this.getView().byId("idStrikeinput").setValue(oData.Strikename);
                        this.getView().byId("idStartDate").setValue(oData.FromDate);
                        this.getView().byId("idEndDate").setValue(oData.ToDate);
                        this.getView().byId("idUnioninput").setValue(oData.UnionName);
                        if (oData.Declaration === "HQ") {
                            this.getView().byId("idCheckBox1").setSelected(true);
                            this.getView().byId("idCheckBox2").setSelected(false);
                        } else if (oData.Declaration === "OS") {
                            this.getView().byId("idCheckBox1").setSelected(false);
                            this.getView().byId("idCheckBox2").setSelected(true);
                        } else {
                            this.getView().byId("idCheckBox1").setSelected(false);
                            this.getView().byId("idCheckBox2").setSelected(false);
                        }
                        if (oData.ParticipationDays === "Few") {
                            this.getView().byId("idparticipateselect").setSelectedKey("02");
                            this.getView().byId("idHbox").setVisible(true);
                            var startDate = this.getView().byId("idStartDate").getDateValue();
                            var endDate = this.getView().byId("idEndDate").getDateValue();
                            var getDateArray = function (start, end) {
                                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                                    pattern: "dd.MM.yyyy"
                                });
                                var arr = new Array();
                                var dt = new Date(start);
                                while (dt <= end) {
                                    arr.push(new Date(dt));
                                    dt.setDate(dt.getDate() + 1);
                                }
                                for (var i in arr) {
                                    text = oDateTimeInstance.format(arr[i]);
                                    sarray.push({
                                        value: text
                                    });
                                }
                                that.getView().getModel("DateModel").setData(sarray);
                                var Prticipatedates = oData.StrikeDates.split(",");
                                if (Prticipatedates.length > 0) {
                                    var Items = that.getView().byId("idHbox").getItems();
                                    for (var i in Prticipatedates) {
                                        for (var j in Items) {
                                            if (Prticipatedates[i] === Items[j].getText()) {
                                                Items[j].setSelected(true);
                                            }
                                        }

                                    }
                                }
                            }
                            var dateArr = getDateArray(startDate, endDate);
                        } else {
                            this.getView().byId("idparticipateselect").setSelectedKey("01");
                            this.getView().byId("idHbox").setVisible(false);
                        }


                    }.bind(this),
                    error: function (error, response) {
                        var data = JSON.parse(error.responseText);
                        var Mssg = data.error.message.value;
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            Mssg, {
                                styleClass: bCompact ? "sapUiSizeCompact" : ""
                            }
                        );
                    }.bind(this)

                });
            },
            onCalldelete: function () {
                var that = this;
                var self = this.self;
                // var name = this.Strikename;
                var name = this.sname;
                var switchuser = this.oUser;
                this.getView().getModel().remove("/strikeSet(Pernr='" + self + "',Strikename='" + name + "',OtherPernr='" + switchuser + "')", {

                    success: function (oData, response) {
                        sap.m.MessageBox.success(
                            "Strike Participation Cancelled!", {
                                title: "Information",
                                actions: [sap.m.MessageBox.Action.OK],
                                onClose: function (oAction) {
                                    if (oAction === "OK") {
                                        that.onPressNavbutton();
                                    }
                                }
                            });
                        //this.onPressNavbutton();
                    }.bind(this),
                    error: function (error, response) {
                        var data = JSON.parse(error.responseText);
                        var Mssg = data.error.message.value;
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            Mssg, {
                                styleClass: bCompact ? "sapUiSizeCompact" : ""
                            }
                        );
                    }.bind(this)

                });
            },
            onUpdatePress: function (oEvent) {
                var Array = [];
                var that = this;
                var self = this.self;
                var name = this.sname;
                var switchuser = this.oUser;
                var Strike = this.getView().byId("idStrikeinput").getValue();
                var startdate = this.getView().byId("idStartDate").getDateValue();
                var enddate = this.getView().byId("idEndDate").getDateValue();
                var Checkbox = this.getView().byId("idstrikecheck").getSelected();
                var participate = this.getView().byId("idparticipateselect").getSelectedItem().getText();
                var Declaration1 = this.getView().byId("idCheckBox1").getSelected();
                var Declaration2 = this.getView().byId("idCheckBox2").getSelected();
                var selKey = this.getView().byId("idparticipateselect").getSelectedKey();
                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "dd.MM.yyyy"
                });
                var SelItems = this.getView().byId("idHbox").getItems();
                for (var i in SelItems) {
                    if (SelItems[i].getSelected()) {
                        Array.push(SelItems[i].getText());

                    }
                }
                if (Checkbox === false) {
                    Checkbox = "NO";
                } else {
                    Checkbox = "YES";
                }
                if (Declaration1 == true) {
                    var Declare = "HQ"
                } else if (Declaration2 == true) {
                    var Declare = "OS"
                } else {
                    sap.m.MessageBox.error("Please select either of the Declaration before Submitting the Request");
                    return;
                }

                this.array[0].Strikename = Strike;
                this.array[0].StrikeParticipate = Checkbox;
                this.array[0].FromDate = oDateTimeInstance.format(startdate);
                this.array[0].ToDate = oDateTimeInstance.format(enddate);
                this.array[0].StrikeDates = Array.toString();
                this.array[0].StrikeCount = Array.length;
                this.array[0].ParticipationDays = participate;
                this.array[0].Declaration = Declare;
                this.getView().getModel().remove("/strikeSet(Pernr='" + self + "',Strikename='" + name + "',OtherPernr='" + switchuser + "')", {

                    success: function (oData, response) {
                        debugger;
                        that.getView().getModel().create("/strikeSet", that.array[0], {

                            success: function (oData, response) {
                                sap.m.MessageBox.success(
                                    "Request has been Update Successfully. Please Punch Strike in Leave Module for the days selected.", {
                                        title: "Information",
                                        actions: [sap.m.MessageBox.Action.OK],
                                        onClose: function (oAction) {
                                            if (oAction === "OK") {
                                                that.getView().byId("idparticipateselect").setSelectedKey("01");
                                                that.onPressNavbutton();
                                            }
                                        }
                                    });
                            }.bind(this),

                            error: function (error) {
                                sap.m.MessageToast.show("Error");
                            }.bind(this)

                        });
                        // this.onPressNavbutton();
                    }.bind(this),
                    error: function (error, response) {
                        var data = JSON.parse(error.responseText);
                        var Mssg = data.error.message.value;
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            Mssg, {
                                styleClass: bCompact ? "sapUiSizeCompact" : ""
                            }
                        );
                    }.bind(this)

                });
            },
            onAcceptPress: function () {

                var Array = [];
                var self = this;
                var startdate = this.getView().byId("idStartDate").getDateValue();
                var enddate = this.getView().byId("idEndDate").getDateValue();
                var Checkbox = this.getView().byId("idstrikecheck").getSelected();
                var Strike = this.getView().byId("idStrikeinput").getValue();
                var participate = this.getView().byId("idparticipateselect").getSelectedItem().getText();
                var selKey = this.getView().byId("idparticipateselect").getSelectedKey();
                var Declaration1 = this.getView().byId("idCheckBox1").getSelected();
                var Declaration2 = this.getView().byId("idCheckBox2").getSelected();
                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "dd.MM.yyyy"
                });
                var SelItems = this.getView().byId("idHbox").getItems();
                for (var i in SelItems) {
                    if (SelItems[i].getSelected()) {
                        Array.push(SelItems[i].getText());
                        // var Text = SelItems[i].getText()+",";
                        // this.str =  this.str + Text;    

                    }
                }
                if (startdate === "" || enddate === "") {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please Select Start Date and End Date", {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                    );
                    return;

                }
                if (selKey === "02") {
                    if (Array.length === 0) {
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            "Please Select Dates", {
                                styleClass: bCompact ? "sapUiSizeCompact" : ""
                            }
                        );
                        return;
                    }
                }
                if (Checkbox === false) {
                    Checkbox = "NO";
                } else {
                    Checkbox = "YES";
                }
                if (Declaration1 == true) {
                    var Declare = "HQ"
                } else if (Declaration2 == true) {
                    var Declare = "OS"
                } else {
                    sap.m.MessageBox.error("Please select either of the Declaration before Submitting the Request");
                    return;
                }
                this.array[0].Strikename = Strike;
                this.array[0].StrikeParticipate = Checkbox;
                this.array[0].FromDate = oDateTimeInstance.format(startdate);
                this.array[0].ToDate = oDateTimeInstance.format(enddate);
                this.array[0].StrikeDates = Array.toString();
                this.array[0].StrikeCount = Array.length;
                this.array[0].ParticipationDays = participate;
                this.array[0].Declaration = Declare;
                var sMsg = "You are participating in STRIKE";
                sap.m.MessageBox.information(sMsg, {
                    title: "Information",
                    actions: [sap.m.MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            self.getView().getModel().create("/strikeSet", self.array[0], {

                                success: function (oData, response) {
                                    //sap.m.MessageToast.show(response.headers.statustext);
                                    // self.onPressSelfUser();

                                    sap.m.MessageBox.success(
                                        // "Request has been Submitted Successfully. Please Punch Strike in Leave Module for the days selected.", {
                                        "Your Participation in Strike has been submitted successfully.", { //S4DK906267
                                            title: "Information",
                                            actions: [sap.m.MessageBox.Action.OK],
                                            onClose: function (oAction) {
                                                if (oAction === "OK") {
                                                    self.getView().byId("idparticipateselect").setSelectedKey("01");
                                                    self.onPressNavbutton();
                                                }
                                            }
                                        });
                                }.bind(this),

                                error: function (oData, response) {
                                    sap.ui.core.BusyIndicator.hide();
                                    var sMsg;
                                    try {
                                        if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                                            sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                                        } else {
                                            sMsg = oData.responseText;
                                        }
                                    } catch (error) {
                                        sMsg = oData.responseText;
                                    }
                                    sap.m.MessageBox.error(sMsg);
                                }.bind(this)

                            });
                        }
                    }
                });

            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                try {
                    if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                        sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                    } else {
                        sMsg = oData.responseText;
                    }
                } catch (error) {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },
        });
    });