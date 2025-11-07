var batchout = {};
batchout.product_count = 0;
batchout.init = function () {
    if (typeof farm.fromprocess !== 'undefined') {
        delete farm.fromprocess;
        batchout.farm = farm.farm_detail;
        batchout.house = farm.house_detail;
        batchout.farms = farm.data;
    } else {
        if (farm.farm_detail != 'undefined') {
            delete farm.farm_detail;
            delete farm.house_detail;
            delete farm.data;
        }
    }
    batchout.pageBool = false;
    batchout.page = 1; //initialize page number
    batchout.sortType = '';
    batchout.load(batchout.page);
    $(".batchout_list").html("");
    if ($.mobile.activePage.attr('id') == "batchout") {
        $(".batchout_list").bind('touchend', function (e) {
            $("body").css('overflow-x', 'visible');
            $(".ui-page-active").css('overflow-x', 'visible');
            var activePage = $.mobile.pageContainer.pagecontainer("getActivePage"),
                    screenHeight = $.mobile.getScreenHeight(),
                    contentHeight = $(".batchout_list", activePage).outerHeight(),
                    header = $(".ui-header", activePage).outerHeight() - 1,
                    scrolled = $(window).scrollTop(),
                    footer = $(".batchout-fixed", activePage).outerHeight() - 1,
                    scrollEnd = contentHeight - screenHeight + header + footer;
            if (activePage[0].id == "batchout" && scrolled >= scrollEnd) {
                if (batchout.pageBool === false) {
                    batchout.page++;
                    batchout.load(batchout.page);
                }
            }
        });
    }
};

batchout.load = function (page) {
    if (typeof page === "undefined") {
        page = 1;
    }
    if (typeof farm.house_detail !== 'undefined') {
        $(".batchout_view_list").addClass("d-none");
        $(".batchout-data").addClass("d-none");
        $(".batchout_filter").addClass("d-none");
        $(".batchoutform").addClass("d-none");
        $(".batchout_view").addClass("d-none");
        $(".batchout_form").removeClass("d-none");
        $("#batchout #cd-nav").addClass("d-none");
        batchout.form();
    } else {
        var filter = '';
        common.alertLoading('batchout', 'Lifting List');
        $(".batchout-data").removeClass("d-none");
        $(".batchout_list").removeClass("d-none");
        $(".batchout_filter").removeClass("d-none");
        $(".batchoutform").addClass("d-none");
        $(".batchout_view").addClass("d-none");
        $(".batchout_form").addClass("d-none");
        $("#batchout #cd-nav").removeClass("d-none");
        //console.log($(".batchout_filter").hasClass("d-none"));
        if (batchout.filter) {
            if (batchout.filterdate != "") {
                filter = filter + '&BatchoutSearch[date]=' + batchout.filterdate;
            }
        } else {
            var out = '';
            var output = '';
            output += '<div class="batchout_list_view clearfix list-sort-box">';
            output += '<div onclick="batchout.sortPopup();" class="col-xs-4 text-gray text-left">';
            output += '<i class="icon-filter" aria-hidden="true"></i> Filter by';
            output += '</div>';
            output += '<div class="col-xs-8 text-gray text-right">';
            output += '<span class="batchout_sort_result">ALL</span>';
            output += '</div>';
            output += '</div>';
            output += '<div class="batchout_filter_box"></div>';
            $(".batchout_filter").html(output);
        }

        var api = new $.RestClient(config.apiRoot);

        var rq;
        if (typeof farm.house_detail !== 'undefined') {
            api.add('batchout', {url: 'batchouts?BatchoutSearch[house_id]=' + farm.house_detail.id + '&page=' + page + filter, stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key});
            rq = api.batchout.read({nature: batchout.farm.nature, house_id: farm.house_detail.id, placement_id: farm.house_detail.activeHatches[0].placement_id, status: 'COMPLETED', expand: 'delivery.customer, delivery.deliveryProducts, transfer.storage, spenthens.houseHatches.house.farm.fullname'});
        } else if (typeof farm.farm_detail !== 'undefined') {
            api.add('batchout', {url: 'batchouts?BatchoutSearchpage=' + page + filter, stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key});
            rq = api.batchout.read({nature: batchout.farm.nature, farm_id: farm.farm_detail.id, placement_id: farm.house_detail.activeHatches[0].placement_id, status: 'COMPLETED', expand: 'delivery.customer, transfer.storage, spenthens.houseHatches.house.farm.fullname'});
        } else {
            api.add('batchout', {url: 'batchouts?BatchoutSearch[house_id]=&page=' + page + filter, stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key});
            rq = api.batchout.read({expand: 'house.farm.fullname, delivery.customer, delivery.deliveryProducts, transfer.storage, spenthens.houseHatches.house.farm.fullname'});
        }

        /* if (typeof farm.house_id !== 'undefined' && farm.house_id != '') {
         rq = api.batchout.read({action: 'by-house', source: batchout.source, source_id: batchout.source_id, mode: batchout.mode, expand: 'batchoutProducts,batchoutProducts.product,batchoutProducts.storage,farm,employee'});
         } else {
         rq = api.batchout.read({expand: 'batchoutProducts,batchoutProducts.product,batchoutProducts.storage,farm,employee'});
         } */
        var out = '';
        rq.done(function (rs) {
            //console.log(rs);
            if (rs.length > 0) {
                $(rs).each(function (index, dl) {
                    out += '<div class="batchout_list_view clearfix batchout-list-view-' + dl.id + '">';
                    out += '<div class="col-xs-6 no-padding-right">';
                    out += '<div class="dealer_name">';
                    if (dl.status == 'COMPLETED') {
                        if (dl.delivery_id != null && typeof dl.delivery.deliveryProducts !== 'undefined' && dl.delivery.deliveryProducts.length > 0) {
                            out += '<a class="" href="javascript:void(0);" onclick="batchout.renderSummary(' + dl.id + ', ' + dl.delivery.deliveryProducts[0].id + ', 1);">' + dl.batchout_no + '&nbsp;&nbsp;<span class="label label-danger">' + dl.status + '</span></a>';
                        } else {
                            out += '<a class="" href="javascript:void(0);">' + dl.batchout_no + '&nbsp;&nbsp;<span class="label label-danger">' + dl.status + '</span></a>';
                        }
                    } else {
                        out += '<a class="" href="javascript:void(0);" onclick="batchout.form(' + dl.id + ');">' + dl.batchout_no + '&nbsp;&nbsp;<span class="label label-danger">' + dl.status + '</span></a>';
                    }
                    out += '</div>';
                    // out += '<div class="batchout_details">' + dl.farm.name + '</div>';
                    out += '<div class="batchout_details">' + formatDate(dl.date) + '</div>';
                    out += '</div>';
                    out += '<div class="col-xs-6 batchout_details">';
                    if (typeof dl.spenthens !== 'undefined' && dl.spenthens.length > 0) {
                        $(dl.spenthens).each(function (sk, sv) {
                            $(sv.houseHatches).each(function (hk, hv) {
                                if (hv.house.farm.nature == 'LAYER') {
                                    out += '<div><b>' + hv.house.farm.fullname + ' (' + hv.house.name + ') : ' + parseInt(hv.quantity * -1) + ' </b></div>';
                                }
                                if (hv.house.farm.nature == 'BROILER') {
                                    out += '<div><b>' + hv.house.farm.fullname + ' : ' + parseInt(hv.quantity * -1) + ' </b></div>';
                                }
                                if (hv.house.farm.nature == 'BREEDER') {
                                    out += '<div><b>' + hv.house.farm.fullname + ' </b></div>';
                                    out += '<div><b>Male: </b> (' + parseInt(hv.male * -1) + ') </div>';
                                    out += '<div><b>Female: </b> (' + parseInt(hv.female * -1) + ') </div>';
                                }
                            });
                        });
                    } else {
                        //console.log(dl.house_id);
                        if (dl.house_id != '' && dl.house_id != null) {
                            if (dl.house.farm.nature == 'LAYER') {
                                out += '<div><b>' + dl.house.farm.fullname + ' (' + dl.house.name + ') </b></div>';
                            }
                            if (dl.house.farm.nature == 'BROILER') {
                                out += '<div><b>' + dl.house.farm.fullname + ' </b></div>';
                            }
                        }
                    }
                    out += '</div>';
                    out += '</div>';
                    out += '<div></div>';
                    out += '</div></div>';
                    var exist_id = $(".batchout-list-view-" + dl.id);
                    ////console.log(exist_id.length);
                    if (exist_id.length != 0) {
                        batchout.pageBool = true;
                        return false;
                    }
                    if (rs.length < 20 || rs.length == 0) {
                        batchout.pageBool = true;
                    }
                });
            } else {
                out += '<div class="no_record"><div class="f-modal-alert"><div class="f-modal-icon f-modal-warning scaleWarning"> <span class="f-modal-body pulseWarningIns"></span> <span class="f-modal-dot pulseWarningIns"></span></div></div> <div style="color: #2478b0;" class="">No Record Found</div></div>';
                batchout.page = 1;
            }
            //console.log(out);
            if (batchout.page == 1) {
                $(".batchout_list").html(out).enhanceWithin();
            } else {
                if (batchout.pageBool === false) {
                    $(".batchout_list").append(out).enhanceWithin();
                }
            }
        }).fail(function (error) {
            //alert(JSON.stringify(error));
            //showApiErrorPopup(error);
        });
        if (typeof farm.house_detail !== 'undefined') {
            $("#batchout .ui-btn-left i").addClass("fa-arrow-left");
            $("#batchout .ui-btn-left").attr("onclick", "batchout.renderProcesses();");
        } else {
            $("#batchout .ui-btn-left i").addClass("fa-bars");
            $("#batchout .ui-btn-left").attr("onclick", "openPanel();");
        }
        closePopupWindow('batchout', 'close');
    }
};
batchout.sortPopup = function () {
    $(".batchout_filter_box").html("");
    batchout.farms = poultry.getFarms();
    var out = '';
    out += '<div class="modal fade" id="batchoutSortModel" role="dialog">';
    out += '<div class="modal-dialog">';
    out += '<div class="modal-content">';
    out += '<div class="modal-header">';
    out += '<button type="button" class="close" data-dismiss="modal">&times;</button>';
    out += '<h4 class="modal-title">Filter</h4>';
    out += '</div>';
    out += '<div class="modal-body">';
    out += '<div class="" role="alert">';
    out += '<div class="sort-container">';
    out += '<div class="text-left">';
    out += '<section>';
    out += '<div class="form-field batchout-date">';
    out += '<h5 class="text-left"> Date</h5>';
    out += '<input type="date" id="batchoutfilter-date" class="form-control">';
    out += '<div class="help-block text-error"></div>';
    out += '</div>';
    out += '</section>';
    out += '</div>';
    out += '</div>';
    out += '</div>';
    out += '</div>';
    out += '<div class="modal-footer">';
    out += '<button onclick="batchout.getFilter();" type="button" class="btn btn-default">Filter</button>';
    out += '</div>';
    out += '</div>';
    out += '</div>';
    out += '</div>';
    $(".batchout_filter_box").html(out);
    $('#batchoutSortModel').modal('show');
};
batchout.getFilter = function () {
    $('#batchoutSortModel').modal('hide');
    $('.modal-backdrop').remove();
    batchout.filterfarm_id = $('#batchoutfilter-farm_id').val();
    batchout.filterdate = $('#batchoutfilter-date').val();
    if (batchout.filterfarm_id != '' || batchout.filterdate != '') {
        batchout.filter = true;
        $(".batchout_sort_result").html('<span class="search-icon" onclick="batchout.clearFilter();"><i onclick="batchout.clearFilter();" class="icon-cancel-squared cd-popup-trigger red-color"></i></span> <span onclick="batchout.clearFilter();">ALL</span>');
    } else {
        batchout.filter = false;
        $(".batchout_sort_result").html('');
    }
    batchout.init();
};
batchout.clearFilter = function () {
    batchout.filter = false;
    batchout.init();
};
batchout.sortChecked = function (value) {
    if (value == "ALL") {
        $("input[name='batchout_status_sort']").prop('checked', false);
        $("input[name='batchout_priority_sort']").prop('checked', false);
    } else {
        $("input[name='batchout_sort_all']").prop('checked', false);
    }
};
batchout.form = function (id = '') {
    $("#batchoutModal").modal('hide');
    $('.modal-backdrop').remove();
    $("body").removeClass("ui-overlay-a");
    $("body").removeClass("modal-open");
    if (typeof farm.house_detail !== 'undefined') {
        batchout.getPendingLiftings();
    }
    common.alertLoading(id, 'Lifting Form');
    $(".batchout_form").removeClass("d-none");
    $(".batchout_list").addClass("d-none");
    $(".batchout_view").addClass("d-none");
    $(".batchout_filter").addClass("d-none");
    $("#batchout #cd-nav").addClass("d-none");
    batchout.customers = common.getCustomers();
    batchout.company = common.getCompany(['deliveryno']);
    batchout.batchoutProducts = [];
    if (id != '') {
        batchout.getData(id);
    }
    var out = '';
    if (typeof batchout.farm !== 'undefined') {
        out += '<div class="dealer_list_form" style="padding: 0px !important;">';
        out += '<section>';
        out += '<div class="box-body">';
        out += '<div class="form-wrapper">';
        out += '<h5 class="box-title"><a href="javascript:void(0)" class="ui-link"><i class="icon-farm"></i>' + (batchout.farm?.fullname ?? batchout.farm?.name) + '</a></h5>';
        out += '</div>';
        out += '</div>';
        out += '</section>';
        out += '</div>';
    }
    out += batchout.renderCustomerInfo(id);
    out += batchout.renderTransportInfo(id);
    out += batchout.renderDeliveryInfo(id);


    // POpup modal
    out += '<div class="modal fade" id="batchoutModal" role="dialog">';
    out += '<div class="modal-dialog">';

    out += '<div class="modal-content">';
    out += '<div class="modal-header">';
    //out += '<button type="button" class="close popup-close" data-dismiss="modal">&times;</button>';
    out += '<h4 class="modal-title">Open Liftings</h4>';
    out += '</div>';
    out += '<div class="modal-body" style="height: 300px; overflow:auto;">';
    out += '</div>';
    out += '<div class="modal-footer">';
    out += '<div class="col-xs-12 no-padding">';
    out += '<input type="button" class="btn btn-primary" data-dismiss="modal" value="New Lifting">';
    out += '</div>';
    out += '</div>';
    out += '</div>';

    out += '</div>';
    out += '</div>';


    $(".batchout_form").html(out).enhanceWithin();
    $('.selectpicker').selectpicker();

    if (typeof id !== 'undefined' && id !== '') {
        $("#batchout .batchout_title").html('<a href="javascript:void(0);" class="ui-link" onclick="batchout.basicFormSubmit(' + id + '); ">Load  <i class="fa fa-arrow-right"></i></a>');
    } else {
        $("#batchout .batchout_title").html('<a href="javascript:void(0);" class="ui-link" onclick="batchout.basicFormSubmit(\'\'); ">Load  <i class="fa fa-arrow-right"></i></a>');
    }
    closePopupWindow(id, 'close');
    if (typeof farm.house_detail !== 'undefined') {
        if (id == '') {
            if (batchout.pending_liftings.length > 0 || batchout.scheduled_liftings.length > 0) {
                batchout.renderPendingPopup();
            }
        } else {
            $('.popup-close').trigger('click');
        }
    }
    $("#batchout .ui-btn-left i").removeClass("fa-bars");
    $("#batchout .ui-btn-left i").addClass("fa-arrow-left");
    $("#batchout .ui-btn-left").attr("onclick", "batchout.closePanel();");
    $("#batchout .page_header").html("Lifting");
};

batchout.renderPendingPopup = function () {
    var out = '';
    if (batchout.scheduled_liftings.length > 0) {
        out += '<div class="box box-primary">';
        out += '<div class="box-header with-border">';
        out += '<h3 class="box-title">Scheduled</h3>';
        out += '</div>';
        out += '<div class="box-body" style="padding: 0px;">';
        out += '<table class="table table-bordered" width="100%">';
        out += '<thead>';
        out += '<tr>';
        out += '<th width="25%">Lifting No</th>';
        out += '<th width="45%">Customer</th>';
        out += '<th width="30%">Date</th>';
        out += '</tr>';
        out += '</thead>';
        out += '<tbody>';
        $(batchout.scheduled_liftings).each(function (sk, sv) {
            out += '<tr>';
            out += '<td><a onclick="batchout.form(' + sv.id + ')">' + sv.batchout_no + '</a></td>';
            out += '<td>' + sv.order.customer.name + '</td>';
            out += '<td>' + dbFormatDate(sv.date) + '</td>';
            out += '</tr>';
        });
        out += '</tbody>';
        out += '</table>';
        out += '</div>';
        out += '</div>';
    }
    if (batchout.pending_liftings.length > 0) {
        out += '<div class="box box-primary">';
        out += '<div class="box-header with-border">';
        out += '<h3 class="box-title">Non Completed</h3>';
        out += '</div>';
        out += '<div class="box-body" style="padding: 0px;">';
        out += '<table class="table table-bordered" width="100%">';
        out += '<thead>';
        out += '<tr>';
        out += '<th width="25%">Lifting No</th>';
        out += '<th width="50%">Customer</th>';
        out += '<th width="25%">Date</th>';
        out += '</tr>';
        out += '</thead>';
        out += '<tbody>';
        $(batchout.pending_liftings).each(function (sk, sv) {
            out += '<tr>';
            out += '<td><a onclick="batchout.form(' + sv.id + ')">' + sv.batchout_no + '</a></td>';
            out += '<td>' + sv.delivery.customer.name + '</td>';
            out += '<td>' + dbFormatDate(sv.date) + '</td>';
            out += '</tr>';
        });
        out += '</tbody>';
        out += '</table>';
        out += '</div>';
        out += '</div>';
    }
    $('#batchoutModal').find('.modal-body').html(out);
    $('#batchoutModal').modal({backdrop: 'static', keyboard: false}, 'show');
    //$('#batchoutModal').modal('show');
};

batchout.renderProcesses = function () {
    $(":mobile-pagecontainer").pagecontainer("change", "#farm");
};

batchout.getPendingLiftings = function () {
    var api = new $.RestClient(config.apiRoot);
    api.add('batchout', {url: 'batchouts', stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key, sync: true});
    var house_id = typeof farm.house_detail !== 'undefined' ? farm.house_detail.id : batchout.data.house_id;
    var rq = api.batchout.read({action: 'pending_lifts', house_id: house_id, expand: 'order, order.customer, delivery, delivery.customer, spenthens.houseHatches.house.farm'});
    rq.done(function (rs) {
        batchout.scheduled_liftings = rs.scheduled;
        batchout.pending_liftings = rs.pending;
    }).fail(function (error) {
        showApiErrorPopup(error);
    });
};

batchout.getData = function (id) {
    var api = new $.RestClient(config.apiRoot);
    api.add('batchout', {url: 'batchouts/' + id, stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key, sync: true});
    var rq = api.batchout.read({expand: 'company, house.farm.fullname, house.activeHatches, order, order.customer, delivery, delivery.customer, delivery.deliveredBy.fullname, delivery.deliveryProducts.product, delivery.deliveryProducts.deliveryProductEmptyWeighings, delivery.deliveryProducts.deliveryProductLoadedWeighings, delivery.deliveryProducts.deliveryProductBirdsDenominations, transfer, transfer.storage, transfer.transferProducts.product, spenthens.houseHatches.house.activeHatches, spenthens.houseHatches.house.farm.fullname'});
    rq.done(function (rs) {
        batchout.data = rs;
        //console.log(rs);
    }).fail(function (error) {
        showApiErrorPopup(error);
    });
};

batchout.renderCustomerInfo = function (id) {
    var out = '';
    out += '<div class="dealer_list_form" style="padding: 0px !important;">';
    out += '<section>';
    out += '<div class="login-page">';
    out += '<div class="box box-primary">';
    out += '<div class="box-header with-border">';
    out += '<h3 class="box-title">Customer Information</h3>';
    out += '</div>';
    out += '<div class="box-body">';
    out += '<div class="form-wrapper">';
    out += '<input type="hidden" class="form-control" id="delivery-mode" value="DIRECT">';
    out += '<input type="hidden" class="form-control" id="delivery-type" value="BIRD">';
    out += '<input type="hidden" class="form-control" id="delivery-against" value="BATCHOUT">';
    out += '<input type="hidden" class="form-control" id="batchout-mode" value="DELIVERY">';
    out += '<input type="hidden" class="form-control" id="batchout-status" value="' + (id != '' && id !== 'undefined' ? batchout.data.status : 'DRAFT') + '">';
    out += '<div class="dealer-form">';
    out += '<h5 class="text-left no-padding">Customer <span style="color:red;">*</span></h5>';

    if (id != '' && batchout.data.order_id != '' && batchout.data.order_id != null) {
        out += '<input type="text" class="form-control" value="' + batchout.data.order.customer.name + '" readonly>';
        out += '<input type="hidden" id="delivery-customer_id" class="form-control" value="' + batchout.data.order.customer_id + '"  readonly>';
    } else {
        out += '<div class="delivery_customer_list cp-select-box">';
        out += '<select id="delivery-customer_id" data-iconpos="noicon" class="selectpicker delivery_customer_id" data-live-search="true">';
        out += '<option data-tokens="" value="">Select Customer</option>';
        $(batchout.customers).each(function (ck, cv) {
            var selected = '';
            if (typeof id !== 'undefined' && id != '') {
                if (cv.id == batchout.data.delivery.customer_id) {
                    selected = 'selected';
                }
            } else {
                if (batchout.customers.length == 1) {
                    selected = "selected";
                }
            }
            out += '<option ' + selected + ' data-tokens="' + cv.name + '" value="' + cv.id + '" ' + selected + '>' + cv.name + '</option>';
        });
        out += '</select>';
        out += '</div>';
    }
    out += '<div class="help-block"></div>';
    out += '</div>';
    out += '</div>';
    var dates = dbFormatDate();
    var due_terms = '';
    var due_on_receipt = '';
    var net_15 = '';
    var net_30 = '';
    var net_45 = '';
    var due_end_of_month = '';
    var custom = '';
    var due_date = dbFormatDate();
    var delivery_no = batchout.company.deliveryno;
    var reference = '';
    if (typeof id !== 'undefined' && id != '') {
        dates = batchout.data.date;
        if (batchout.data.delivery_id != '' && batchout.data.delivery_id != null) {
            due_terms = batchout.data.delivery.due_terms;
            due_on_receipt = due_terms == 'Due On Receipt' ? 'selected' : '';
            net_15 = due_terms == '15 days' ? 'selected' : '';
            net_30 = due_terms == '30 days' ? 'selected' : '';
            net_45 = due_terms == '45 days' ? 'selected' : '';
            due_end_of_month = due_terms == 'end_of_month' ? 'selected' : '';
            custom = due_terms == 'custom' ? 'selected' : '';
            due_date = batchout.data.delivery.due_date;
            delivery_no = batchout.data.delivery.delivery_no;
            reference = batchout.data.delivery.reference;
        }
    }


    out += '<div class="row">';
    out += '<div class=col-xs-6 no-padding">';
    out += '<h5 class="text-left"> Delivery No </h5>';
    out += '<div class="dealer-form">';
    out += '<input type="text" class="form-control" value="' + delivery_no + '" id="delivery-delivery_no" readonly>';
    out += '<div class="help-block"></div>';
    out += '</div>';
    out += '</div>';
    out += '<div class=col-xs-6 no-padding">';
    out += '<h5 class="text-left"> Reference </h5>';
    out += '<div class="dealer-form">';
    out += '<input type="text" style="border: 1px solid #777;" value="' + reference + '" id="delivery-reference" placeholder="Reference">';
    out += '<div class="help-block"></div>';
    out += '</div>';
    out += '</div>';
    out += '</div>';
    out += '<div class="row">';
    out += '<div class="col-xs-12" style="color: red;">';
    out += '<input type="hidden" name="Delivery[manual_sequence]" value="0">';
    out += '<input type="checkbox" value="1" class="cp-checkbox" id="delivery-manual_sequence" style="width: 12px !important; left: 0px !important; margin: 0px !important;" onchange="batchout.toggleDeliveryno();"><span style="margin-left: 15px; color: red;"> Set Manual Delivery No</span>';
    out += '</div>';
    //out += '<div class="col-xs-11" style="left: 20px; color: red;">Set Manual Delivery No</div>';
    out += '</div>';
    out += '<div class="row">';
    out += '<div class=col-xs-12 no-padding">';
    out += '<h5 class="text-left"> Date <span style="color:red;">*</span></h5>';
    out += '<div class="dealer-form">';
    out += '<input type="date" class="form-control" value="' + dates + '" id="batchout-date" placeholder="Sales Order Date" onchange="batchout.changeDueDate()">';
    //out += '<input type="hidden" class="form-control" value="' + dates + '" id="batchout-date" placeholder="Sales Order Date">';
    out += '<div class="help-block"></div>';
    out += '</div>';
    out += '</div>';
    out += '</div>';
    out += '<div class="row">';
    out += '<div class=col-xs-6 no-padding">';
    out += '<h5 class="text-left"> Due Terms </h5>';
    out += '<div class="dealer-form">';
    out += '<select id="delivery-due_terms" class="form-control" data-iconpos="noicon" aria-invalid="false" onchange="batchout.changeDueDate();">';
    out += '<option value="Due On Receipt" ' + due_on_receipt + '>Due On Receipt</option>';
    out += '<option value="15 days" ' + net_15 + '>Net 15</option>';
    out += '<option value="30 days" ' + net_30 + '>Net 30</option>';
    out += '<option value="45 days" ' + net_45 + '>Net 45</option>';
    out += '<option value="end_of_month" ' + due_end_of_month + '>Due end of the month</option>';
    out += '<option value="custom" ' + custom + '>Custom</option>';
    out += '</select>';
    out += '<div class="help-block"></div>';
    out += '</div>';
    out += '</div>';
    out += '<div class=col-xs-6 no-padding">';
    out += '<h5 class="text-left"> Due Date </h5>';
    out += '<div class="dealer-form">';
    out += '<input type="date" class="form-control" value="' + due_date + '" id="delivery-due_date" placeholder="Due Date" batchout="delivery.changeDueTerms();">';
    out += '<div class="help-block"></div>';
    out += '</div>';
    out += '</div>';
    out += '</div>';
    out += '</div>';
    out += '</div>';
    out += '</div>';
    out += '</section>';
    out += '</div>';
    return out;
};
batchout.renderTransportInfo = function (id) {
    var truck_no = '';
    var truck_in = '';
    var truck_out = '';
    var driver = '';
    var contact = '';
    if (typeof id !== 'undefined' && id != '') {
        if (batchout.data.delivery_id != '' && batchout.data.delivery_id != null) {
            truck_no = batchout.data.delivery.truck_no;
            truck_in = (batchout.data.delivery.truck_in_dt != '' && batchout.data.delivery.truck_in_dt != null) ? batchout.data.delivery.truck_in_dt.replace(" ", "T") : '';
            truck_out = (batchout.data.delivery.truck_out_dt != '' && batchout.data.delivery.truck_out_dt != null) ? batchout.data.delivery.truck_out_dt.replace(" ", "T") : '';
            driver = batchout.data.delivery.driver;
            contact = batchout.data.delivery.contact;
        } else {
            truck_no = batchout.data.truck_no;
        }
    }
    var out = '';
    out += '<div class="dealer_list_form" style="padding: 0px !important;">';
    out += '<section>';
    out += '<div class="login-page">';
    out += '<div class="box box-primary">';
    out += '<div class="box-header with-border">';
    out += '<h3 class="box-title">Transport Information</h3>';
    out += '</div>';
    out += '<div class="box-body">';
    out += '<div class="row">';
    out += '<div class=col-xs-12 no-padding">';
    out += '<h5 class="text-left">Truck No <span style="color:red;">*</span></h5>';
    out += '<div class="dealer-form">';
    out += '<input type="text" style="border: 1px solid #777;" id="delivery-truck_no" placeholder="Truck No.." value="' + truck_no + '">';
    out += '<div class="help-block"></div>';
    out += '</div>';
    out += '</div>';
    out += '</div>';
    out += '<div class="row">';
    out += '<div class=col-xs-6 no-padding">';
    out += '<h5 class="text-left"> Truck IN </h5>';
    out += '<div class="dealer-form">';
    out += '<input type="datetime-local" class="form-control" id="delivery-truck_in_dt" value="' + truck_in + '">';
    out += '<div class="help-block"></div>';
    out += '</div>';
    out += '</div>';
    out += '<div class=col-xs-6 no-padding">';
    out += '<h5 class="text-left"> Truck Out </h5>';
    out += '<div class="dealer-form">';
    out += '<input type="datetime-local" class="form-control" id="delivery-truck_out_dt" value="' + truck_out + '">';
    out += '<div class="help-block"></div>';
    out += '</div>';
    out += '</div>';
    out += '</div>';
    out += '<div class="row">';
    out += '<div class=col-xs-6 no-padding">';
    out += '<h5 class="text-left"> Driver </h5>';
    out += '<div class="dealer-form">';
    out += '<input type="text" style="border: 1px solid #777;" id="delivery-driver" placeholder="Driver.." value="' + driver + '">';
    out += '<div class="help-block"></div>';
    out += '</div>';
    out += '</div>';
    out += '<div class=col-xs-6 no-padding">';
    out += '<h5 class="text-left"> Contact </h5>';
    out += '<div class="dealer-form">';
    out += '<input type="text" style="border: 1px solid #777;" id="delivery-contact" placeholder="Contact..." value="' + contact + '">';
    //out += '<input type="hidden" class="form-control" value="' + dates + '" id="batchout-date" placeholder="Sales Order Date">';
    out += '<div class="help-block"></div>';
    out += '</div>';
    out += '</div>';
    out += '</div>';
    out += '</div>';
    out += '</div>';
    out += '</div>';
    out += '</section>';
    out += '</div>';
    return out;
};

batchout.renderDeliveryInfo = function (id) {
    var method = '';
    var scale_no = '';
    if (typeof id !== 'undefined' && id != '') {
        method = batchout.data.method;
        scale_no = batchout.data.scale_no != null ? batchout.data.scale_no : '';
    }
    var out = '';
    out += '<div class="dealer_list_form" style="padding: 0px !important;">';
    out += '<section>';
    out += '<div class="login-page">';
    out += '<div class="box box-primary">';
    out += '<div class="box-header with-border">';
    out += '<h3 class="box-title">Delivery Information</h3>';
    out += '</div>';

    out += '<div class="box-body">';

    out += '<div class="row">';

    out += '<div class=col-xs-6 no-padding">';
    out += '<h5 class="text-left"> Scale No</h5>';
    out += '<div class="dealer-form">';
    out += '<input type="hidden" class="form-control" id="batchout-employee_id" value="' + user.profile.id + '">';
//   out += '<input type="hidden" class="form-control" id="batchout-method" value="CAGE">';
    out += '<input type="text" style="border: 1px solid #777;" id="batchout-scale_no" placeholder="Scale No.." value="' + scale_no + '">';
    out += '<div class="help-block"></div>';
    out += '</div>';
    out += '</div>';

    if (farm && farm.farm_detail && farm.farm_detail.nature == "BROILER"||batchout?.data?.house?.farm?.nature == "BROILER") {
        out += '<div class=col-xs-6 no-padding">';
        out += '<h5 class="text-left">Loading method</h5>';
        out += '<div class="dealer-form">';
        out += '<select class="form-control" data-iconpos="noicon" id="batchout-method">';
        out += '<option value="CAGE"' + (method == "CAGE" ? ' selected' : '') + '>CAGE</option>';
        out += '</select>';
        out += '</div>';
        out += '</div>';
//        out += '<input type="hidden" class="form-control" id="batchout-method" value="CAGE">';
    } else if (farm && farm.farm_detail && farm.farm_detail.nature == "LAYER"||batchout?.data?.house?.farm?.nature == "LAYER") {
        out += '<div class=col-xs-6 no-padding">';
        out += '<h5 class="text-left">Loading method</h5>';
        out += '<div class="dealer-form">';
        out += '<select class="form-control" data-iconpos="noicon" id="batchout-method">';
        out += '<option value="CAGE"' + (method == "CAGE" ? ' selected' : '') + '>CAGE</option>';
        out += '<option value="BULK"' + (method == "BULK" ? ' selected' : '') + '>BULK</option>';
        out += '</select>';
        out += '</div>';
        out += '</div>';
    } else if (farm && farm.farm_detail && farm.farm_detail.nature == "BREEDER"||batchout?.data?.house?.farm?.nature == "BREEDER") {
        out += '<div class=col-xs-6 no-padding">';
        out += '<h5 class="text-left">Loading method</h5>';
        out += '<div class="dealer-form">';
        out += '<select class="form-control" data-iconpos="noicon" id="batchout-method">';
        out += '<option value="BULK"' + (method == "BULK" ? ' selected' : '') + '>BULK</option>';
        out += '</select>';
        out += '</div>';
        out += '</div>';
    }

    out += '</div>';
    //SECOND ROW :

    if ((farm?.farm_detail?.nature === "LAYER" || farm?.farm_detail?.nature === "BROILER") || 
    (batchout.data?.house?.farm?.nature === "LAYER" || batchout.data?.house?.farm?.nature === "BROILER")) {

        out += '<div class="row second-row">';

        var bird_condition = 0;
        if (typeof id !== 'undefined' && id != '') {
            if (batchout.data.delivery != null) {
                bird_condition = batchout.data.delivery.deliveryProducts[0]?.bird_condition;
            }
        }
        out += '<div class=col-xs-6 no-padding">';
        out += '<h5 class="text-left">Weak Birds?</h5>';
        out += '<div class="dealer-form">';
        out += '<select class="form-control" data-iconpos="noicon" id="deliveryproduct-bird_condition">';
        out += '<option value="GOOD" ' + (bird_condition == 'GOOD' ? "selected" : "") + '>Good</option>';
        out += '<option value="WEAK" ' + (bird_condition == 'WEAK' ? "selected" : "") + '>Weak</option>';
        out += '<option value="CULLS" ' + (bird_condition == 'CULLS' ? "selected" : "") + '>Culls</option>';
        out += '</select>';
        out += '</div>';
        out += '</div>';

        out += '<div class=col-xs-6 no-padding">';
        out += '<h5 class="text-left">Batch Name <span style="color:red;">*</span> </h5>';
        out += '<div class="dealer-form">';
        out += '<select class="form-control" data-iconpos="noicon"  data-live-search="true" id="househatch-hatch_id" onchange="handleHatchChange(this);">';
        //out += '<option value="" disabled selected>Select Batch</option>';
        //out += '<select data-iconpos="noicon" class="selectpicker househatch-hatch_id" data-live-search="true" onchange="batchout.generateSpenthen(' + batchout.data?.id + ');">';
        if (farm?.house_detail?.activeHatches && Array.isArray(farm.house_detail.activeHatches) && farm.house_detail.activeHatches.length > 0) {
            farm.house_detail.activeHatches.forEach(function (hatch) {
                if (hatch?.name) { // Ensure `hatch.name` exists
                    out += `<option data-tokens="${hatch.name}" value="${hatch.id}">${hatch.name} - ${hatch.quantity}</option>`;
                }
            });
        }  else if (batchout.data?.house?.activeHatches && Array.isArray(batchout.data.house.activeHatches) && batchout.data.house.activeHatches.length > 0) {
           // console.log("Using batchout.data.house.activeHatches:", batchout.data.house.activeHatches);
            batchout.data.house.activeHatches.forEach(function (hatch) {
                if (hatch?.name) {
                    out += `<option data-tokens="${hatch.name}" value="${hatch.id}">${hatch.name} - ${hatch.quantity}</option>`;
                }
            });
        }else {
            out += '<option value="">No Batches Available</option>';
        }

        out += '</select>';
        out += '</div>';
        out += '</div>';

        out += '</div>';//end of row

    }

    out += '</div>';//end of box-body


    out += '</div>';
    out += '</div>';
    out += '</section>';
    out += '</div>';
    return out;
};

function handleHatchChange() {
    selectedHatchIdcage = document.getElementById("househatch-hatch_id").value;
    //console.log("Selected Hatch ID:", selectedHatchIdcage);
    batchout.selectedHatchIdcage = selectedHatchIdcage;
}

$(document).on('change', '#batchout-method', function () {
    if ($(this).val() === 'BULK') {
        $('.second-row').hide().find('input, select, textarea').val('');
    } else {
        $('.second-row').show();
    }
});


batchout.renderDeliveryForm = function (id) {
    batchout.getData(id);
    $(".batchout_form").removeClass('d-none');
    $(".batchout_view").addClass('d-none');
    if (batchout.data.method == 'BULK') {
//        alert("multi batch / Cage is working..!!!");
        var out = '';
        if (typeof batchout.farm !== 'undefined') {
            out += '<div class="dealer_list_form" style="padding: 0px !important;">';
            out += '<section>';
            out += '<div class="box-body">';
            out += '<div class="form-wrapper">';
            out += '<h5 class="box-title"><a href="javascript:void(0)" class="ui-link"><i class="icon-farm"></i>' + (batchout.farm?.fullname ?? batchout.farm?.name) + '</a></h5>';
            out += '</div>';
            out += '</div>';
            out += '</section>';
            out += '</div>';
        }
        //out += batchout.renderFarmInfo(id);
        out += batchout.renderHatchInfo(id);
        $(".batchout_form").html(out).enhanceWithin();
        $('.selectpicker').selectpicker();
        batchout.getHatchDetails(id);
        batchout.renderHouses(id);
        updateRowQuantity();
        $("#batchout .batchout_title").html('<a href="javascript:void(0);" class="ui-link" onclick="batchout.deliveryFormSubmit(' + id + ');">Product <i class="fa fa-arrow-right"></i></a>');
        closePopupWindow(id, 'close');
        $("#batchout .ui-btn-left i").removeClass("fa-bars");
        $("#batchout .ui-btn-left i").addClass("fa-arrow-left");
//        $("#batchout .ui-btn-left").attr("onclick", "batchout.closePanel();");
        if (batchout.data.method === 'CAGE') {
            // For "cage", set the button action to close the panel
            $("#batchout .ui-btn-left").attr("onclick", "batchout.closePanel();");
        } else if (batchout.data.method === 'BULK') {
            // For "bulk", load the batchout.form function
            $("#batchout .ui-btn-left").attr("onclick", "batchout.form(" + batchout.data.id + ");");
        }
        $("#batchout .page_header").html("Lifting");
    } else {
//        alert("single batch / Cage is working..!!!");
        batchout.generateSpenthen(id);
    }

};

batchout.renderFarmInfo = function (id) {
    var out = '';
    out += '<div class="dealer_list_form" style="padding: 0px !important;">';
    out += '<section>';
    out += '<div class="login-page">';
    out += '<div class="box box-primary">';
    out += '<div class="box-header with-border">';
    out += '<h3 class="box-title">Farm Information</h3>';
    out += '</div>';
    out += '<div class="box-body">';
    out += '<div class="form-wrapper">';
    out += '<div class="dealer-form">';
    out += '<h5 class="text-left no-padding">Farm <span style="color:red;">*</span></h5>';
    out += '<div class="househatch-farm_list cp-select-box">';
    out += '<select id="househatch-farm_id" data-iconpos="noicon" class="selectpicker househatch_farm_id" data-live-search="true" onchange=" batchout.getHatchDetails(' + id + '); batchout.renderHouses(' + id + ');">';
    out += '<option data-tokens="" value="">Select Farm</option>';
    var selected;
    var farm_id;
    $(batchout.farms).each(function (ck, cv) {
        if (typeof batchout.farm.id !== 'undefined') {
            if (batchout.farm.id == cv.id) {
                out += '<option selected data-tokens="' + cv.fullname + '" value="' + cv.id + '" ' + selected + '>' + cv.name + '</option>';
            }
        } else {
            selected = '';
            if (batchout.data.spenthens.length > 0) {
                $(batchout.data.spenthens).each(function (sk, sv) {
                    farm_id = sv.houseHatches[0].house.farm_id;
                });
            } else {
                if (batchout.farms.length == 1) {
                    farm_id = batchout.farms[0].id;
                }
            }
            if (farm_id == cv.id) {
                selected = 'selected';
            }
            out += '<option ' + selected + ' data-tokens="' + cv.fullname + '" value="' + cv.id + '" ' + selected + '>' + cv.name + '</option>';
        }
    });
    out += '</select>';
    out += '</div>';
    out += '<div class="help-block"></div>';
    out += '</div>';
    out += '</div>';
    out += '</div>';
    out += '</div>';
    out += '</section>';
    out += '</div>';
    out += '</div>';
    return out;
};

batchout.renderHouses = function (id) {
    var farm_id = $('#househatch-farm_id').val();
    var out;
    var i = 0;
    var row_id = '';
    $('.househatch_row').each(function () {
        row_id = $(this).attr('id');
        out = '';
        out += '<select data-iconpos="noicon" class="selectpicker househatch-house_id" data-live-search="true" onchange="batchout.renderHatches(this); batchout.generateSpenthen(' + id + ');">';
        out += '<option data-tokens="" value="">Select House</option>';
        var selected = '';
        var house_cnt = 0;
        var house_id = '';
        $(batchout.farms).each(function (fk, fv) {
            if (farm_id == fv.id) {
                $(fv.houses).each(function (hk, hv) {
                    house_id = hv.id;
                    house_cnt++;
                });
            }
        });
        $(batchout.farms).each(function (fk, fv) {
            if (farm_id == fv.id) {
                $(fv.houses).each(function (hk, hv) {
                    selected = '';
                    if (typeof batchout.data.spenthens[row_id] !== 'undefined') {
                        house_id = batchout.data.spenthens[row_id].houseHatches[0].house_id;
                        if (house_id == hv.id) {
                            selected = 'selected';
                        }
                    } else {
                        if (house_cnt == 1 && house_id == hv.id) {
                            selected = 'selected';
                        }
                    }
                    out += '<option data-tokens="' + hv.fullname + '" value="' + hv.id + '" ' + selected + '>' + hv.fullname + '</option>';
                });
            }
        });
        out += '</select>';
        $(this).find('.househatch-house_list').html(out);
        batchout.renderHatches(this);
        i++;
    });
    $('.selectpicker').selectpicker();
};

batchout.renderHatches = function (el) {
    var row_id = $(el).closest('.househatch_row').attr('id');
    var house_id = $(el).closest('.househatch_row').find('select.househatch-house_id').val();
    if (house_id != '' && house_id != null) {
        var out = '';
        out += '<select data-iconpos="noicon" class="selectpicker househatch-hatch_id" data-live-search="true" onchange="batchout.renderBirdsCount(this); batchout.generateSpenthen(' + batchout.data.id + ');">';
        out += '<option data-tokens="" value="">Select Hatch</option>';
        var selected = '';
        var hatch_cnt = 0;
        var hatch_id = '';
        //console.log(batchout.hatches);
        $(batchout.hatches).each(function (hk, hv) {
            //console.log(house_id + '==' + hv.house_id);
            if (house_id == hv.house_id) {
                hatch_id = hv.hatch_id;
                hatch_cnt++;
            }
        });
        $(batchout.hatches).each(function (hk, hv) {
            if (house_id == hv.house_id) {
                selected = '';
                if (typeof batchout.data.spenthens[row_id] !== 'undefined') {
                    hatch_id = batchout.data.spenthens[row_id].houseHatches[0].hatch_id;
                    if (hatch_id == hv.hatch_id) {
                        selected = 'selected';
                    }
                } else {
                    if (hatch_cnt == 1 && hatch_id == hv.hatch_id) {
                        selected = 'selected';
                    }
                }
                out += '<option data-tokens="' + hv.name + '" value="' + hv.hatch_id + '" ' + selected + '>' + hv.name + '</option>';
            }
        });
        out += '</select>';
        $(el).closest('.househatch_row').find('.househatch-hatch_list').html(out);
        if (hatch_cnt == 1 || (hatch_id != '' && hatch_id != null)) {
            batchout.renderBirdsCount(el);
        }
        $('.selectpicker').selectpicker();
    }
};

batchout.renderBirdsCount = function (el) {
    var house_id = $(el).closest('.househatch_row').find('select.househatch-house_id').val();
    var hatch_id = $(el).closest('.househatch_row').find('select.househatch-hatch_id').val();
    var birds = 0;
    var male = 0;
    var female = 0;
    var product_id = '';
    $(batchout.hatches).each(function (hk, hv) {
        if (house_id == hv.house_id && hatch_id == hv.hatch_id) {
            product_id = hv.product_id;
            birds = hv.quantity;
            male = hv.male;
            female = hv.female;
        }
    });
    if (farm?.farm_detail?.nature == 'BREEDER'||batchout.data?.house?.farm?.nature == 'BREEDER') {
        $(el).closest('.househatch_row').find('.birds_quantity').html('<span style="font-weight: bold;">Male:  </span>' + male + '<span style="font-weight: bold;">Female:  </span>' + female);
    } else {
        $(el).closest('.househatch_row').find('.birds_quantity').html('<span style="font-weight: bold;">Birds Count: </span>' + birds);
    }
    $(el).closest('.househatch_row').find('.househatch-product_id').val(product_id);
    $(el).closest('.househatch_row').find('.househatch-birds_info').val(birds);
    $(el).closest('.househatch_row').find('.househatch-male_info').val(male);
    $(el).closest('.househatch_row').find('.househatch-female_info').val(female);
};

batchout.getHatchDetails = function (id) {
    var farm_id = (batchout.farm && batchout.farm.id) ? batchout.farm.id : null;
    if (farm_id != '' && farm_id != null) {
        var api = new $.RestClient(config.apiRoot);
        api.add('hatch', {url: 'house-hatches', stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key, sync: true});
        if (farm && farm.farm_detail && farm.farm_detail.nature == "BROILER") {
            var rq = api.hatch.read({action: 'hatchDetails', farm_id: farm_id, date: batchout.data.date, batchout_id: id, placement_id: farm.house_detail.activeHatches[0].placement_id});
        } else {
            var rq = api.hatch.read({action: 'hatchDetails', farm_id: farm_id, date: batchout.data.date, batchout_id: id});
        }
        rq.done(function (rs) {
            batchout.hatches = rs;
        }).fail(function (error) {
            showApiErrorPopup(error);
        });
    }
};
batchout.renderHatchInfo = function (id = '') {
    var out = '';
    out += '<div class="dealer_list_form" style="padding: 0px !important;">';
    out += '<section>';
    out += '<div class="login-page">';
    out += '<div class="box box-primary">';
    out += '<div class="box-header with-border">';
    out += '<div class="col-sm-10 col-xs-10 no-padding"><h3 class="box-title">Delivery Details</h3></div>';

    out += '</div>';
    out += '<div class="box-body">';
    out += '<table width="100%" class="househatch_table">';
    out += batchout.renderDeliveryAttr(id);
    out += '</table>';
    out += '</div>';
    out += '</div>';
    out += '</section>';
    if (batchout.data.house.activeHatches.length > 1 && batchout.data.method == 'BULK') {
        out += '<div class="box-title" style="margin-top: 20px; margin-left: 15px; margin-bottom: 15px;">';
        out += '<i class="fa fa-plus-square fa-lg" style="margin-right: 8px; color: #3c8dbc;" onclick="batchout.addProduct(' + id + ');" aria-hidden="true"></i>';
        out += '<span class="box-title" style="margin-left: 5px; font-size: 16px; cursor: pointer; color: #3c8dbc;" onclick="batchout.addProduct(' + id + ');">Add New Batch</span>';
        out += '</div>';
    }

    out += '</div>';
    return out;
};

batchout.avgWeightBreeder = 0;
batchout.avgWeight = 0;

batchout.calculateWeight = function (el) {
    var weight = 0;
    var totalbirds = 0;
    var birds = $(el).closest('.househatch_row').find('input.househatch-quantity').val();
    var male = $(el).closest('.househatch_row').find('input.househatch-male').val();
    var female = $(el).closest('.househatch_row').find('input.househatch-female').val();
    var empty = $(el).closest('.househatch_row').find('input.househatch-empty_weight').val();
    var loaded = $(el).closest('.househatch_row').find('input.househatch-loaded_weight').val();
    weight = parseFloat(loaded) - parseFloat(empty);
    totalbirds = parseInt(male) + parseInt(female);
    $(el).closest('.househatch_row').find('input.househatch-weight').val(parseFloat(weight).toFixed(3));
    if (farm?.farm_detail?.nature == 'BREEDER'||batchout.data?.house?.farm?.nature == 'BREEDER') {
        if (parseFloat(totalbirds) > 0) {
            var avg_weight = parseFloat(weight) / parseFloat(totalbirds);
            $(el).closest('.househatch_row').find('.birds_avg_weight').text(parseFloat(avg_weight).toFixed(3) + " kg");
        }
    } else {
    
        if (parseFloat(birds) > 0) {
            var avg_weight = parseFloat(weight) / parseFloat(birds);
            $(el).closest('.househatch_row').find('.birds_avg_weight').text(parseFloat(avg_weight).toFixed(3) + " kg");
        }
    }
};

batchout.addProduct = function (id) {
    var out = batchout.renderDeliveryAttr(id, 'new');
    var verticalLine = '<div class="vertical-line"></div>';
    $('.househatch_table').append(verticalLine);
    $('.househatch_table').append(out);
    $('.selectpicker').selectpicker('refresh');

    // Assign unique IDs to rows and quantity fields
    var i = 0;
    $('.househatch_table').find('.househatch_row').each(function () {
        $(this).attr('id', `row_${i}`); // Unique ID for each row
        //$(this).find('.quantity-display').attr('id', `quantity_${i}`); // Unique ID for quantity display
        i++;
    });

    batchout.renderHouses(id);
};

batchout.removeHouses = function (id) {
    // Find the row with the specified rowId and remove it

    $('.househatch_table').find(`#${id}`).remove();

    // Re-index the remaining rows to maintain sequential order
    var i = 0;
    $('.househatch_table').find('.househatch_row').each(function () {
        $(this).attr('id', i);
        i++;
    });

    // Optionally re-render the house list or any other actions needed
    batchout.renderHouses(); // Call if necessary to update after deletion
};

function removeHouseRow(element) {
    // Get the table or parent container containing the rows
    const table = element.closest('table'); // Adjust the selector if not using a table
    const rows = table.querySelectorAll('.househatch_row'); // Get all rows with the class 'househatch_row'

    if (rows.length > 1) {
        // Locate the nearest row with the class 'househatch_row' and remove it
        const row = element.closest('.househatch_row');
        if (row) {
            row.remove();
        }
    }
}

batchout.renderDeliveryAttr = function (id, add = '') {

    var readonly = '';

    if (batchout.data.method == 'CAGE') {
        readonly = 'readonly';
    }
    var out = '';
    var bird_condition = 0;
    var delivery_info = batchout.data.delivery;
//    
    if (batchout.data.spenthens.length > 0 && add == '') {

        var birds = 0;
        var male = 0;
        var female = 0;

        var loaded_cages = 0;
        var loaded_weight = 0;
        var empty_cages = 0;
        var empty_weight = 0;
        var weight = 0;
        var birds_count = 0;
        var avg_wt = 0;
        var products;
        var totalQuantity = 0;
        var bird_condition = 0;
        var hatch_id = '';
        $(batchout.data.spenthens).each(function (sk, sv) {
            $(sv.houseHatches).each(function (hhk, hhv) {
                products = batchout.data.delivery.deliveryProducts[sk];
                //console.log("Products: ", products);
                if (batchout.data.method == 'CAGE') {
                    $(products).each(function (pk, pv) {
                        $(pv.deliveryProductEmptyWeighings).each(function (ek, ev) {
                            empty_cages += parseInt(ev.cage_quantity);
                            empty_weight += parseFloat(ev.weight);
                        });
                        $(pv.deliveryProductLoadedWeighings).each(function (lk, lv) {
                            loaded_cages += parseInt(lv.cage_quantity);
                            loaded_weight += parseFloat(lv.weight);
                        });
                        if (pv.deliveryProductBirdsDenominations.length > 0) {
                            $(pv.deliveryProductBirdsDenominations).each(function (dk, dv) {
                                birds_count = parseInt(dv.cage_quantity) * parseInt(dv.bird_per_cage);
                            });
                        }
                    });
                } else {

                    hatch_id = sv.hatch_id;
                    let hatchData = batchout.data.house.activeHatches.find(hatch => hatch.id === hatch_id);

// Get the quantity of the matched hatch
                    totalQuantity = hatchData ? hatchData.quantity : 0;

                    //console.log("Hatch ID:", hatch_id);
                    //console.log("Quantity:", totalQuantity);
                    empty_weight = products?.empty_weight || 0;
                    loaded_weight = products?.loaded_weight || 0;
                    weight = parseFloat(loaded_weight) - parseFloat(empty_weight);
                    //birds_count = products?.birds || 0;
                    bird_condition = products?.bird_condition || 'GOOD';
                    avg_wt = birds_count > 0 ? (weight / birds_count).toFixed(3) : 0;
                    if (batchout.data.house.farm.nature == 'BREEDER'||farm?.farm_detail?.nature == 'BREEDER') {
                        //console.log(products);
                        male = products.male;
                        female = products.female;
                        //console.log(male);
                    } else {
                        birds_count = products?.birds || 0;
                    }
                }
                weight = parseFloat(parseFloat(loaded_weight) - parseFloat(empty_weight)).toFixed(3);
                avg_wt = (parseInt(birds_count) > 0 ? parseFloat(parseFloat(weight) / parseInt(birds_count)).toFixed(3) : 0);

                out += '<tr class="househatch_row ' + (sk == 0 ? "" : "order-item-form1") + '" id="' + sk + '">';
                out += '<td width="6%" style="vertical-align: top;">';
                out += '<h5 class="text-left"> &nbsp;</h5>';
                out += '<a href="javascript:void(0);" onclick="removeHouseRow(this);"><i class="fa fa-trash text-red"></i></a></td>';
                out += '<td width="100%">';
                out += '<div class="row">';
                out += '<div class="col-xs-12">';
                if (batchout.data.house.activeHatches.length > 1) {
                    out += '<div class="dealer-form">';
                    out += '<h5 class="text-left no-padding">Batch <span style="color:red;">*</span></h5>';
                    out += '<div class="househatch-hatch_list cp-select-box">';
                    out += '<select data-iconpos="noicon" class="selectpicker househatch-hatch_id" data-live-search="true" onchange="updateRowQuantity(this); batchout.generateSpenthen(' + batchout.data.id + ');">';
//                    out += `<select data-iconpos="noicon" class="selectpicker househatch-hatch_id" data-live-search="true" onchange="updateRowQuantity(this)">`;
                    out += '<option data-tokens="" value="">Select Batch</option>';

                    // Populate batch options
                    $.each(batchout.data.house.activeHatches, function (index, value) {
                        out += '<option data-tokens="' + value.name + '"  ' + (hatch_id == value.id ? "selected" : "") + '  value="' + value.id + '" data-quantity=" ' + value.quantity + '">' + value.name + '</option>';
                    });

                    out += '</select>';
                    out += '</div>';
                    out += '<div class="help-block"></div>';
                    out += '</div>';

                    // Quantity display field
                    out += '<div class="display_quantity"><strong>Quantity:</strong> </div>';

                    out += '</div>';

                    // Optional: Pre-select the first batch if needed
                    setTimeout(() => {
                        const selectElement = document.querySelector('.househatch-hatch_id');
                        if (selectElement && selectElement.value === "") {
                            selectElement.value = batchout.data.house.activeHatches[0]?.quantity || "";
                            updateQuantity(selectElement);
                        }
                    }, 0);
                } else {
                    out += '<input type="hidden" class="form-control text-right househatch-hatch_id" value="' + sv.hatch_id + '">';
                }
                out += '<input type="hidden" class="form-control text-right househatch-birds_info" value="' + birds + '">';
                out += '<input type="hidden" class="form-control text-right househatch-male_info" value="' + male + '">';
                out += '<input type="hidden" class="form-control text-right househatch-female_info" value="' + female + '">';
                out += '<input type="hidden" class="form-control text-right househatch-product_id" value="' + delivery_info.deliveryProducts[sk]?.product_id + '">';
                out += '</div>';
                out += '</div>';

                out += '<div class="row">';

                if (batchout.data.house?.farm?.nature == 'BREEDER'||farm?.farm_detail?.nature == "BREEDER") {

                    out += '<div class="col-xs-4">';
                    out += '<h5 class="text-left">Quantity(M)<span style="color:red;">*</span></h5>';
                    out += '<div class="dealer-form">';
                    out += '<input type="number"  style="border: 1px solid #777;" class="form-control househatch-male text-right" value="' + male + '" onclick="common.checkInputValueOnclick(this)" onblur="common.checkInputValueOnblur(this); batchout.generateSpenthen(' + id + ');" onkeyup="batchout.calculateWeight(this);" >';
                    out += '<div class="help-block"></div>';
                    out += '</div>';
                    out += '</div>';

                    out += '<div class="col-xs-4">';
                    out += '<h5 class="text-left">Quantity(F)<span style="color:red;">*</span></h5>';
                    out += '<div class="dealer-form">';
                    out += '<input type="number"  style="border: 1px solid #777;" class="form-control househatch-female text-right" value="' + female + '" onclick="common.checkInputValueOnclick(this)" onblur="common.checkInputValueOnblur(this); batchout.generateSpenthen(' + id + ');" onkeyup="batchout.calculateWeight(this);" >';
                    out += '<div class="help-block"></div>';
                    out += '</div>';
                    out += '</div>';
                } else {
                    out += '<div class="col-xs-8">';
                    out += '<h5 class="text-left">No of Birds<span style="color:red;">*</span></h5>';
                    out += '<div class="dealer-form">';
                    out += '<input type="number" style="border: 1px solid #777;" class="form-control househatch-quantity text-right" value="' + birds_count + '" onclick="common.checkInputValueOnclick(this)" onblur="common.checkInputValueOnblur(this); batchout.generateSpenthen(' + id + ');">';
                    out += '<div class="help-block"></div>';
                    out += '</div>';
                    out += '</div>';
                }


                out += '<div class="col-xs-4">';
                out += '<h5 class="text-left">Weak Birds?</h5>';
                out += '<div class="dealer-form">';
                out += '<select class="form-control deliveryproduct-bird_condition" data-iconpos="noicon" aria-invalid="false" onchange="batchout.generateSpenthen(' + id + ');">';
                out += '<option value="GOOD" ' + (bird_condition == 'GOOD' ? "selected" : "") + '>Good</option>';
                out += '<option value="WEAK" ' + (bird_condition == 'WEAK' ? "selected" : "") + '>Weak</option>';
                out += '<option value="CULLS" ' + (bird_condition == 'CULLS' ? "selected" : "") + '>Culls</option>';
                out += '</select>';
                out += '<div class="help-block"></div>';
                out += '</div>';
                out += '</div>';

                if (Array.isArray(batchout.data.house.activeHatches) && batchout.data.house.activeHatches.length == 1) {
                    //console.log(batchout.data.house.activeHatches);
                    batchout.data.house.activeHatches.forEach(hatch => {
                        if (farm && farm.farm_detail && farm.farm_detail.nature == "BREEDER"||batchout?.data?.house?.farm?.nature == 'BREEDER') {
                            out += `<div class="birds_quantity text-left">
                        <span style="font-weight: bold;">Male: ${hatch.male}, 
                         Female: ${hatch.female}</span> 
                    </div>`;
                        } else {
                            totalQuantity = hatch.quantity;
//                    out += `<option data-tokens="${hatch.name}" value="${hatch.id}">${hatch.name} - ${hatch.quantity}</option>`;
                            out += '<div class="birds_quantity text-left"><span style="font-weight: bold;">Birds Count: </span>  ' + totalQuantity + ' </div>';
                        }
                    });

                }

                //console.log(delivery_info.deliveryProducts[sk].id);
                if (batchout.data.method == 'CAGE') {
                    out += '<div class="col-xs-3 text-right">';
                    out += '<h5 class="text-left">&nbsp;</h5>';
                    out += '<a class="btn btn-default loading-scale" onclick="batchout.renderEmptyCage(' + delivery_info.deliveryProducts[sk].id + ');" data-original-title="Add Weighing."><i class="icon-balance-scale" aria-hidden="true"></i></a>';
                    out += '<input type="hidden" class="form-control househatch-empty_weight" value="' + empty_weight + '">';
                    out += '<input type="hidden" class="form-control househatch-loaded_weight" value="' + loaded_weight + '">';
                    out += '<input type="hidden" class="form-control househatch-weight" value="' + weight + '" readonly>';
                    out += '</div>';
                }
                out += '</div>';
                if (batchout.data.method == 'BULK') {
                    out += '<div class="row">';
                    out += '<div class="col-xs-4">';
                    out += '<h5 class="text-left"> Empty</h5>';
                    out += '<div class="dealer-form">';
                    out += '<input type="number" style="border: 1px solid #777;" class="form-control househatch-empty_weight text-right" value="' + parseFloat(delivery_info.deliveryProducts[sk].empty_weight).toFixed(3) + '" step="any" ' + readonly + ' onclick="common.checkInputValueOnclick(this)" onblur="common.checkInputValueOnblur(this);  batchout.generateSpenthen(' + id + ');" onkeyup="batchout.calculateWeight(this);">';
                    out += '<div class="help-block"></div>';
                    out += '</div>';
                    out += '</div>';
                    out += '<div class="col-xs-4">';
                    out += '<h5 class="text-left"> Loaded</h5>';
                    out += '<div class="dealer-form">';
                    out += '<input type="number" style="border: 1px solid #777;" class="form-control househatch-loaded_weight text-right" value="' + parseFloat(delivery_info.deliveryProducts[sk].loaded_weight).toFixed(3) + '" step="any" ' + readonly + ' onclick="common.checkInputValueOnclick(this)" onblur="common.checkInputValueOnblur(this); batchout.generateSpenthen(' + id + ');" onkeyup="batchout.calculateWeight(this);">';
                    out += '<div class="help-block"></div>';
                    out += '</div>';
                    out += '</div>';
                    out += '<div class="col-xs-4">';
                    out += '<h5 class="text-left"> Net Weight</h5>';
                    out += '<div class="dealer-form">';
                    out += '<input type="number" class="form-control househatch-weight text-right" value="' + delivery_info.deliveryProducts[sk].quantity + '" step="any" readonly>';
                    out += '<div class="help-block"></div>';
                    out += '</div>';
                    out += '</div>';
                    out += '</div>';
                }
                out += '<div class="row">';
                out += '<div class="col-xs-12 text-right">';
                out += '<span style="font-weight: bold;">Avg Weight: </span><span class="birds_avg_weight">' + parseFloat(avg_wt).toFixed(3) + ' Kg</span>';
                out += '</div>';
                out += '</div>';
                out += '</td>';
                out += '</tr>';
            });
        });
    } else {
        //alert("else condition is working..");
        var totalQuantity = 0;
        var weak = 0;
        var sk = 0;
        out += '<tr class="househatch_row" id="' + id + '">';
        out += '<td width="6%" style="vertical-align: top;">';
        out += '<h5 class="text-left"> &nbsp;</h5>';
        out += '<a href="javascript:void(0);" onclick="removeHouseRow(this);"><i class="fa fa-trash text-red"></i></a></td>';
        out += '<td width="100%">';
        out += '<div class="row">';
        out += '<div class="col-xs-12">';
        out += '<input type="hidden" class="form-control text-right househatch-farm_id" value="' + batchout.farm?.farm_id + '">';
        out += '<input type="hidden" class="form-control text-right househatch-house_id" value="' + batchout.data.house_id + '">';
        if (batchout.data.house.activeHatches.length > 1) {
            out += '<div class="dealer-form">';
            out += '<h5 class="text-left no-padding">Batch <span style="color:red;">*</span></h5>';
            out += '<div class="househatch-hatch_list cp-select-box">';
//            out += `<select data-iconpos="noicon" class="selectpicker househatch-hatch_id" data-live-search="true" onchange="updateRowQuantity(this)">`;
            out += '<select data-iconpos="noicon" class="selectpicker househatch-hatch_id" data-live-search="true" onchange="updateRowQuantity(this); batchout.generateSpenthen(' + batchout.data.id + ');">';
            out += '<option data-tokens="" value="">Select Batch</option>';

            $.each(batchout.data.house.activeHatches, function (index, value) {
                out += '<option data-tokens="' + value.name + '"   value="' + value.id + '" data-quantity=" ' + value.quantity + '">' + value.name + '</option>';
            });
            out += '</select>';
            out += '</div>';
            out += '<div class="help-block"></div>';
            out += '</div>';

            // Quantity display field
            out += '<div class="display_quantity"><strong>Quantity:</strong> </div>';

            out += '</div>';

            // Optional: Pre-select the first batch if needed
            setTimeout(() => {
                const selectElement = document.querySelector('.househatch-hatch_id');
                if (selectElement && selectElement.value === "") {
                    selectElement.value = batchout.data.house.activeHatches[0]?.quantity || "";
                    updateQuantity(selectElement);
                }
            }, 0);
        } else {
            out += '<input type="hidden" class="form-control text-right househatch-hatch_id" value="' +
                    (Array.isArray(batchout.hatches) && batchout.hatches.length === 1 ? batchout.hatches[0].hatch_id : '') +
                    '">';
        }
        out += '<input type="hidden" class="form-control text-right househatch-birds_info" value="' + (Array.isArray(batchout.hatches) && batchout.hatches.length === 1 ? batchout.hatches[0].hatch_id : '') + '">';
        out += '<input type="hidden" class="form-control text-right househatch-male_info" value="' + (Array.isArray(batchout.hatches) && batchout.hatches.length === 1 ? batchout.hatches[0].hatch_id : '') + '">';
        out += '<input type="hidden" class="form-control text-right househatch-female_info" value="' + (Array.isArray(batchout.hatches) && batchout.hatches.length === 1 ? batchout.hatches[0].hatch_id : '') + '">';
        out += '<input type="hidden" class="form-control text-right househatch-product_id" value="' + (Array.isArray(batchout.hatches) && batchout.hatches.length === 1 ? batchout.hatches[0].hatch_id : '') + '">';
        out += '</div>';
        out += '</div>';

        out += '<div class="row">';

        if (farm.farm_detail?.nature == 'BREEDER'||batchout.data.house?.farm?.nature == 'BREEDER') {

            out += '<div class="col-xs-4">';
            out += '<h5 class="text-left">Quantity(M)<span style="color:red;">*</span></h5>';
            out += '<div class="dealer-form">';
            out += '<input type="number"  style="border: 1px solid #777;" class="form-control househatch-male text-right" value="0" onclick="common.checkInputValueOnclick(this)" onblur="common.checkInputValueOnblur(this); batchout.generateSpenthen(' + id + ');" onkeyup="batchout.calculateWeight(this);" >';
            out += '<div class="help-block"></div>';
            out += '</div>';
            out += '</div>';

            out += '<div class="col-xs-4">';
            out += '<h5 class="text-left">Quantity(F)<span style="color:red;">*</span></h5>';
            out += '<div class="dealer-form">';
            out += '<input type="number"  style="border: 1px solid #777;" class="form-control househatch-female text-right" value="0" onclick="common.checkInputValueOnclick(this)" onblur="common.checkInputValueOnblur(this); batchout.generateSpenthen(' + id + ');" onkeyup="batchout.calculateWeight(this);" >';
            out += '<div class="help-block"></div>';
            out += '</div>';
            out += '</div>';
        } else {
            out += '<div class="col-xs-8">';
            out += '<h5 class="text-left">No of Birds<span style="color:red;">*</span></h5>';
            out += '<div class="dealer-form">';
            out += '<input type="number" style="border: 1px solid #777;" class="form-control househatch-quantity text-right" value="' + birds_count + '" onclick="common.checkInputValueOnclick(this)" onblur="common.checkInputValueOnblur(this); batchout.generateSpenthen(' + id + ');">';
            out += '<div class="help-block"></div>';
            out += '</div>';
            out += '</div>';
        }

        out += '<div class="col-xs-4">';
        out += '<h5 class="text-left">Weak Birds?</h5>';
        out += '<div class="dealer-form">';
        out += '<select class="form-control deliveryproduct-bird_condition" data-iconpos="noicon" aria-invalid="false" onchange="batchout.generateSpenthen(' + id + ');">';
        out += '<option value="GOOD" ' + (bird_condition == 'GOOD' ? "selected" : "") + '>Good</option>';
        out += '<option value="WEAK" ' + (bird_condition == 'WEAK' ? "selected" : "") + '>Weak</option>';
        out += '<option value="CULLS" ' + (bird_condition == 'CULLS' ? "selected" : "") + '>Culls</option>';
        out += '</select>';
        out += '<div class="help-block"></div>';
        out += '</div>';
        out += '</div>';

        if (Array.isArray(batchout.data.house.activeHatches) && batchout.data.house.activeHatches.length == 1) {

            batchout.data.house.activeHatches.forEach(hatch => {
                if (farm && farm.farm_detail && farm.farm_detail.nature == "BREEDER"||batchout.data?.house?.farm?.nature == 'BREEDER') {
                    out += `<div class="birds_quantity text-left">
                        <span style="font-weight: bold;">Male: ${hatch.male}, 
                         Female: ${hatch.female}</span> 
                    </div>`;
                } else {
                    totalQuantity = hatch.quantity;
//                    out += `<option data-tokens="${hatch.name}" value="${hatch.id}">${hatch.name} - ${hatch.quantity}</option>`;
                    out += '<div class="birds_quantity text-left"><span style="font-weight: bold;">Birds Count: </span>  ' + totalQuantity + ' </div>';
                }
            });

        }

        if (batchout.data.method == 'CAGE') {
            out += '<div class="col-xs-3 text-right">';
            out += '<h5 class="text-left">&nbsp;</h5>';
            out += '<a class="btn btn-default loading-scale" onclick="batchout.renderEmptyCage(' + delivery_info.deliveryProducts.delivery_id + ');" data-original-title="Add Weighing."><i class="icon-balance-scale" aria-hidden="true"></i></a>';
            out += '<input type="hidden" class="form-control househatch-empty_weight" value="0" ' + readonly + '>';
            out += '<input type="hidden" class="form-control househatch-loaded_weight" value="0" ' + readonly + '>';
            out += '<input type="hidden" class="form-control househatch-weight" value="0" readonly>';
            out += '</div>';
        }
        out += '</div>';
        if (batchout.data.method == 'BULK') {
            out += '<div class="row">';
            out += '<div class="col-xs-4">';
            out += '<h5 class="text-left"> Empty</h5>';
            out += '<div class="dealer-form">';
            out += '<input type="number"  style="border: 1px solid #777;" class="form-control househatch-empty_weight text-right" value="0" step="any" ' + readonly + ' onclick="common.checkInputValueOnclick(this)" onblur="common.checkInputValueOnblur(this); batchout.generateSpenthen(' + id + ');" onkeyup="batchout.calculateWeight(this);">';
            out += '<div class="help-block"></div>';
            out += '</div>';
            out += '</div>';
            out += '<div class="col-xs-4">';
            out += '<h5 class="text-left"> Loaded</h5>';
            out += '<div class="dealer-form">';
            out += '<input type="number" style="border: 1px solid #777;" class="form-control househatch-loaded_weight text-right" value="0" step="any" ' + readonly + ' onclick="common.checkInputValueOnclick(this)" onblur="common.checkInputValueOnblur(this); batchout.generateSpenthen(' + id + ');" onkeyup="batchout.calculateWeight(this);">';
            out += '<div class="help-block"></div>';
            out += '</div>';
            out += '</div>';
            out += '<div class="col-xs-4">';
            out += '<h5 class="text-left">Net Weight</h5>';
            out += '<div class="dealer-form">';
            out += '<input type="number" class="form-control househatch-weight text-right" value="0" step="any" readonly>';
            out += '<div class="help-block"></div>';
            out += '</div>';
            out += '</div>';
            out += '</div>';
        }
        out += '<div class="row">';
        out += '<div class="col-xs-12 text-right">';
        out += '<span style="font-weight: bold;">Avg Weight: </span><span class="birds_avg_weight">' + parseFloat(avg_wt).toFixed(3) + ' Kg</span>';
        out += '</div>';
        out += '</div>';
        out += '</td>';
        out += '</tr>';
    }
    return out;
};

function updateRowQuantity(selectElement) {
    
    var hatch_id = '';
    var quantity_div = '';
    $('.househatch_row').each(function () {

        hatch_id = $(this).find('select.househatch-hatch_id').val();
        quantity_div = $(this).find('div.display_quantity');
        
        if (hatch_id != "" && hatch_id != null) {
            $.each(batchout.data.house.activeHatches, function (index, value) {
                if (parseInt(value.id) == parseInt(hatch_id)) {
                    
                    $(quantity_div).html('<strong>Quantity:</strong> ' + value.quantity);
                }
                
            });
        }
    });
    if (typeof selectElement !== 'undefined')
    {
       var row = $(selectElement).closest('.househatch_row');
   var quantityDisplay = row.find('.quantity-display');

 
    var selectedHatchId = selectElement.value; 
   var selectedQuantity = $(selectElement).find(":selected").data("quantity");
    var selectedProductId = $(selectElement).find(":selected").data("product-id");

   if (selectedQuantity) {
        quantityDisplay.text(`Quantity: ${selectedQuantity}`);
   } else {
        quantityDisplay.text('Quantity: ');
   }

    batchout.selectedHatchId = selectedHatchId;
    batchout.selectedProductId = selectedProductId; 
    
    }
  
}

batchout.renderEmptyCage = function (id = '') {
    batchout.getData(batchout.data.id);
    var out = '';
    out += '<div class="dealer_list_form" style="padding: 0px !important;">';
    out += '<div class="col-xs-12 half-padding text-right connection_details" style="display:none;"><b>Connected Device: </b><span class="connected_device" style="color: green;"></span></div>';
    out += '<div class="col-xs-12">&nbsp;</div>';
    out += '<section>';
    out += '<div class="box-body">';
    out += '<div class="form-wrapper">';
    out += '<h5 class="box-title">';
    out += '<div class="col-xs-10 no-padding"><a href="javascript:void(0)" class="ui-link"><i class="icon-farm"></i>' + batchout.data.house.farm.fullname + '</a></div>';
    out += '<div class="col-xs-2 no-padding text-right"><a class="btn btn-default bluetooth_connect_btn ui-link" onclick="BTScale.showDevices();">B</a></div>';
    out += '</h5>';
    out += '<div class="col-sm-12 col-xs-12 no-padding"><h5 class="text-left">Customer: <span style="color: black">' + batchout.data.delivery.customer.name + '</span></h5></div>';
    out += '</div>';
    out += '</div>';
    out += '</section>';
    out += '</div>';

    out += '<div class="dealer_list_form" style="padding: 0px !important;">';
    out += '<section>';
    out += '<div class="login-page">';

    out += '<div class="box box-primary">';
    out += '<div class="box-header with-border">';
    out += '<h3 class="box-title">Empty Cage Weighing</h3>';
    out += '</div>';
    out += '<div class="box-body">';
    out += '<table class="table empty_weighing_table" width="100%" border="0">';
    var products;
    var allow_actions = true;
    if (batchout.data.delivery_id != '' && batchout.data.delivery_id != null) {
        products = batchout.data.delivery.deliveryProducts;
        $(products).each(function (pk, pv) {
            var i = 1;
            if (pv.deliveryProductLoadedWeighings.length > 0) {
                allow_actions = false;
            }
            if (pv.deliveryProductEmptyWeighings.length > 0) {
                $(pv.deliveryProductEmptyWeighings).each(function (dk, dv) {
                    if (dk == 0) {
                        out += '<tr>';
                        out += '<td width="5%" style="vertical-align: middle;">&nbsp;</td>';
                        out += '<td width="95%">';
                        out += '<div class="col-xs-5 half-padding text-center">';
                        out += '<h5 class="text-left"> No of cages</h5>';
                        out += '</div>';
                        out += '<div class="col-xs-5 half-padding text-center">';
                        out += '<h5 class="text-left"> Weight</h5>';
                        out += '</div>';
                        if (allow_actions) {
                            out += '<div class="col-xs-2 half-padding text-center">';
                            out += '<h5 class="text-left">&nbsp;</h5>';
                            out += '</div>';
                        }
                        out += '</td>';
                        out += '</tr>';
                    }
                    out += '<tr>';
                    out += '<td width="5%" style="vertical-align: middle;">' + i + '</td>';
                    out += '<td width="95%">';
                    out += '<div class="col-xs-5 half-padding">';
                    out += '<div class="dealer-form">';
                    out += '<div class="text-right">' + parseInt(dv.cage_quantity) + '</div>';
                    out += '</div>';
                    out += '</div>';
                    out += '<div class="col-xs-5 half-padding">';
                    out += '<div class="dealer-form">';
                    out += '<div class="text-right">' + parseFloat(dv.weight).toFixed(3) + '</div>';
                    out += '</div>';
                    out += '</div>';
                    if (allow_actions) {
                        out += '<div class="col-xs-2 half-padding text-center">';
                        out += '<a class="btn btn-default" href="javascript:void(0);" onclick="batchout.removeEmptyWeighing(' + dv.id + ', ' + id + ');"><i class="fa fa-trash text-red"></i></a>';
                        out += '</div>';
                    }
                    out += '</td>';
                    out += '</tr>';
                    i++;
                });
            } else {
                out += '<tr>';
                out += '<td width="5%" style="vertical-align: middle;">&nbsp;</td>';
                out += '<td width="95%">';
                out += '<div class="col-xs-5 half-padding text-center">';
                out += '<h5 class="text-left"> No of cages</h5>';
                out += '</div>';
                out += '<div class="col-xs-5 half-padding text-center">';
                out += '<h5 class="text-left"> Weight</h5>';
                out += '</div>';
                out += '<div class="col-xs-2 half-padding text-center">';
                out += '<h5 class="text-left">&nbsp;</h5>';
                out += '</div>';
                out += '</td>';
                out += '</tr>';
            }
            out += '<tr class="weighing_row">';
            out += '<td width="5%" style="vertical-align: middle;">' + i + '</td>';
            out += '<td width="95%">';
            out += '<div class="col-xs-5 half-padding">';
            out += '<div class="dealer-form">';
            out += '<input type="number"  style="border: 1px solid #777;" class="form-control text-right deliveryproductemptyweighing-cage_quantity" id="deliveryproductemptyweighing-cage_quantity" value="0" onclick="common.checkInputValueOnclick(this)" onblur="common.checkInputValueOnblur(this);" onkeyup="batchout.calculateEmptyDetails();">';
            out += '</div>';
            out += '</div>';
            out += '<div class="col-xs-5 half-padding">';
            out += '<div class="dealer-form">';
            out += '<input type="number"  style="border: 1px solid #777;" class="form-control text-right deliveryproductemptyweighing-weight" id="deliveryproductemptyweighing-weight" value="0" step="any" onclick="common.checkInputValueOnclick(this)" onblur="common.checkInputValueOnblur(this);" onkeyup="batchout.calculateEmptyDetails(); batchout.changeInputMethod(this);">';
            out += '<input type="hidden" class="form-control text-right deliveryproductemptyweighing-input_method" value="MANUAL">';
            out += '</div>';
            out += '</div>';
            out += '<div class="col-xs-2 half-padding text-center">';
            out += '<a class="btn btn-default" onclick="batchout.generateEmptyWeighing(this, ' + id + ');" data-original-title="Add Weighing"><i class="fa fa-check" aria-hidden="true"></i></a>';
            out += '</div>';
            out += '</td>';
            out += '</tr>';

        });
    }
    if (batchout.data.transfer_id != '' && batchout.data.transfer_id != null) {
        products = batchout.data.transfer.transferProducts;
    }
    out += '<tr>';
    out += '<td width="5%" style="vertical-align: middle;"></td>';
    out += '<td width="95%">';
    out += '<div class="col-xs-5 half-padding text-right">';
    out += '<span class="total_cages" style="font-weight:bold;">0</div>';
    out += '</div>';
    out += '<div class="col-xs-5 half-padding text-right">';
    out += '<span class="total_weight" style="font-weight:bold;">0</div>';
    out += '</div>';
    out += '<div class="col-xs-2">';
    out += '</div>';
    out += '</td>';
    out += '</tr>';
    out += '</table>';
    out += '</div>';
    out += '</div>';
    out += '</section>';
    out += '</div>';
    out += '</div>';

    // Popup modal
    out += '<div class="modal fade" id="batchoutModal" role="dialog">';
    out += '<div class="modal-dialog">';

    out += '<div class="modal-content">';
    out += '<div class="modal-header">';
    out += '<button type="button" class="close popup-close" data-dismiss="modal">&times;</button>';
    out += '<h4 class="modal-title">Devices</h4>';
    out += '</div>';
    out += '<div class="modal-body" style="height: 450px;overflow:auto;">';
    out += '</div>';
    out += '</div>';

    //out += batchout.renderProductInfo(id);
    $(".batchout_form").html(out).enhanceWithin();
    batchout.calculateEmptyDetails();
    $('.selectpicker').selectpicker();

    /* BTScale.checkConnection();
     var intervalId = window.setInterval(function () {
     BTScale.checkConnection();
     }, 5000); */
    if (typeof id !== 'undefined' && id !== '') {
        $("#batchout .batchout_title").html('<a href="javascript:void(0);" class="ui-link" onclick="batchout.renderLoadedCage(' + id + ',\'\'); ">Loaded <i class="fa fa-lg fa-arrow-right theme-color"></i></a>');
        //$("#batchout .batchout_title").html('<a href="javascript:void(0);" class="ui-link" onclick="BTScale.disconnect(); batchout.renderLoadedCage(' + id + ',\'\'); ">Loaded <i class="fa fa-lg fa-arrow-right theme-color"></i></a>');
    } else {
        $("#batchout .batchout_title").html('<a href="javascript:void(0);" class="ui-link" onclick="batchout.renderLoadedCage(\'\',\'\'); ">Loaded <i class="fa fa-lg fa-arrow-right theme-color"></i></a>');
    }
    closePopupWindow(id, 'close');
    $("#batchout .ui-btn-left i").removeClass("fa-bars");
    $("#batchout .ui-btn-left i").addClass("fa-arrow-left");
    $("#batchout .ui-btn-left").attr("onclick", "batchout.form(" + batchout.data.id + ");");
    $("#batchout .page_header").html("Lifting");
};

batchout.changeInputMethod = function (el) {
    if ($('.empty_weighing_table').length > 0) {
        $(el).closest('.weighing_row').find('.deliveryproductemptyweighing-input_method').val('MANUAL');
    }
    if ($('.loaded_weighing_table').length > 0) {
        $(el).closest('.weighing_row').find('.deliveryproductloadedweighing-input_method').val('MANUAL');
    }
};

batchout.calculateEmptyDetails = function () {
    var cages = 0;
    var total_cages = 0;
    var weight = 0;
    var total_weight = 0;
    $(batchout.data.delivery.deliveryProducts).each(function (pk, pv) {
        if (pv.deliveryProductEmptyWeighings.length > 0) {
            $(pv.deliveryProductEmptyWeighings).each(function (dk, dv) {
                total_cages = parseInt(total_cages) + parseInt(dv.cage_quantity != '' ? dv.cage_quantity : 0);
                total_weight = parseFloat(total_weight) + parseFloat(dv.weight != '' ? dv.weight : 0);
            });
        }
    });
    $('.weighing_row').each(function () {
        cages = $(this).find('.deliveryproductemptyweighing-cage_quantity').val();
        weight = $(this).find('.deliveryproductemptyweighing-weight').val();
        cages = (cages != '' ? cages : 0);
        weight = (weight != '' ? weight : 0);
        total_cages = parseInt(total_cages) + parseInt(cages);
        total_weight = parseFloat(total_weight) + parseFloat(weight);
    });
    $('.total_cages').text(total_cages);
    $('.total_weight').text(parseFloat(total_weight).toFixed(3));
};

batchout.generateEmptyWeighing = function (el, product_id) {
    if (product_id != '' && product_id != null) {
        common.alertLoading('batchout', 'Submitting data...');
        var data = {};
        var id = $(el).closest('.weighing_row').find('.deliveryproductemptyweighing-id').val();
        var cage_quantity = $(el).closest('.weighing_row').find('.deliveryproductemptyweighing-cage_quantity').val();
        var weight = $(el).closest('.weighing_row').find('.deliveryproductemptyweighing-weight').val();
        var method = $(el).closest('.weighing_row').find('.deliveryproductemptyweighing-input_method').val();
        if (cage_quantity <= 0) {
            user.alertPopup('warning', 'Cage Quantity Should be greater than zero.');
            return false;
        }
        if (weight <= 0) {
            user.alertPopup('warning', 'Weight Should be greater than or equal to zero.');
            return false;
        }
        data.delivery_product_id = product_id;
        data.cage_quantity = cage_quantity;
        data.weight = weight;
        data.input_method = method;
        var api = new $.RestClient(config.apiRoot);
        var rq;
        if (typeof id !== 'undefined' && id != "") {
            api.add('empty_weighing', {url: 'delivery-product-empty-weighings/' + id, stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key, sync: true});
            rq = api.empty_weighing.update(data);
        } else {
            api.add('empty_weighing', {url: 'delivery-product-empty-weighings', stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key, sync: true});
            rq = api.empty_weighing.create(data);
        }
        rq.done(function (rs) {
            closePopupWindow('batchout', 'close');
            //batchout.init();
            batchout.renderEmptyCage(product_id);
        }).fail(function (error) {
            var result = jQuery.parseJSON(error.responseText);
            $(result).each(function (index, value) {
                if (value.field != "") {
                    alert(JSON.stringify(error));
                    user.alertPopup('error', value.message);
                } else {
                    alert(JSON.stringify(error));
                    showApiErrorPopup(error);
                }
            });
        });
    }
};

batchout.removeEmptyWeighing = function (id, product_id) {
    var api = new $.RestClient(config.apiRoot);
    var rq;
    api.add('weighing', {url: 'delivery-product-empty-weighings/' + id, stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key});
    rq = api.weighing.del();
    rq.done(function (rs) {
        batchout.renderEmptyCage(product_id);
    }).fail(function (error) {

    });
};

batchout.renderLoadedCage = function (id = '') {

    batchout.getData(batchout.data.id);
    var empty_cages = 0;
    var empty_weight = 0;
    $(batchout.data.delivery.deliveryProducts).each(function (dpk, dpv) {
        $(dpv.deliveryProductEmptyWeighings).each(function (wk, wv) {
            empty_cages += parseInt(wv.cage_quantity);
            empty_weight += parseFloat(wv.weight);
        });
    });

    if (empty_cages === 0 && empty_weight === 0) {
        user.alertPopup('warning', 'Empty cages and empty weight cannot be zero or empty..');
        return;
    }

    var out = '';
    out += '<div class="dealer_list_form" style="padding: 0px !important;">';
    out += '<div class="col-xs-12 half-padding text-right connection_details" style="display:none;"><b>Connected Device: </b><span class="connected_device" style="color: green;"></span></div>';
    out += '<div class="col-xs-12">&nbsp;</div>';
    out += '<section>';
    out += '<div class="box-body">';
    out += '<div class="form-wrapper">';
    out += '<h5 class="box-title">';
    out += '<div class="col-xs-10 no-padding"><a href="javascript:void(0)" class="ui-link"><i class="icon-farm"></i>' + batchout.data.house.farm.fullname + '</a></div>';
    out += '<div class="col-xs-2 no-padding text-right"><a class="btn btn-default bluetooth_connect_btn ui-link" onclick="BTScale.showDevices();">B</a></div>';
    out += '</h5>';
    out += '<div class="col-sm-12 col-xs-12 no-padding"><h5 class="text-left">Customer: <span style="color:black;">' + batchout.data.delivery.customer.name + '</span></h5></div>';
    out += '<div class="col-sm-6 col-xs-6 no-padding"><h5 class="text-left">Empty Cages: <span style="color:black;">' + empty_cages + '</span></h5><input type="hidden" class="batchout-empty_cages" value="' + empty_cages + '"></div>';
    out += '<div class="col-sm-6 col-xs-6 no-padding"><h5 class="text-left">Weight: <span style="color:black;">' + parseFloat(empty_weight).toFixed(3) + '</span></h5> </div>';
    out += '</div>';
    out += '</div>';
    out += '</section>';
    out += '</div>';

    out += '<div class="dealer_list_form" style="padding: 0px !important;">';
    out += '<section>';
    out += '<div class="login-page">';
    out += '<div class="box box-primary">';
    out += '<div class="box-header with-border">';
    out += '<h3 class="box-title">Loaded Cage Weighing</h3>';
    out += '</div>';
    out += '<div class="box-body">';
    out += '<table class="table loaded_weighing_table" width="100%">';
    var products;
    var allow_actions = true;
    if (batchout.data.delivery_id != '' && batchout.data.delivery_id != null) {
        products = batchout.data.delivery.deliveryProducts;
        $(products).each(function (pk, pv) {
            var i = 1;
            if (pv.deliveryProductBirdsDenominations.length > 0) {
                allow_actions = false;
            }
            if (pv.deliveryProductLoadedWeighings.length > 0) {
                $(pv.deliveryProductLoadedWeighings).each(function (dk, dv) {
                    if (dk == 0) {
                        out += '<tr>';
                        out += '<td width="5%" style="vertical-align: middle;">&nbsp;</td>';
                        out += '<td width="95%">';
                        out += '<div class="col-xs-5 half-padding text-center">';
                        out += '<h5 class="text-left"> No of cages</h5>';
                        out += '</div>';
                        out += '<div class="col-xs-5 half-padding text-center">';
                        out += '<h5 class="text-left"> Weight</h5>';
                        out += '</div>';
                        out += '<div class="col-xs-2">';
                        out += '<h5 class="text-left">&nbsp;</h5>';
                        out += '</div>';
                        out += '</td>';
                        out += '</tr>';
                    }
                    out += '<tr>';
                    out += '<td width="5%" style="vertical-align: middle;">' + (i) + '</td>';
                    out += '<td width="95%">';
                    out += '<div class="col-xs-5 half-padding">';
                    out += '<div class="dealer-form">';

                    out += '<div class="text-right">' + parseInt(dv.cage_quantity) + '</div>';
                    out += '</div>';
                    out += '</div>';
                    out += '<div class="col-xs-5 half-padding">';
                    out += '<div class="dealer-form">';
                    out += '<div class="text-right">' + parseFloat(dv.weight).toFixed(3) + '</div>';
                    out += '</div>';
                    out += '</div>';
                    if (allow_actions) {
                        out += '<div class="col-xs-2 half-padding">';
                        out += '<a class="btn btn-default" href="javascript:void(0);" onclick="batchout.removeLoadedWeighing(' + dv.id + ', ' + id + ');"><i class="fa fa-trash text-red"></i></a>';
                        out += '</div>';
                    }
                    out += '</td>';
                    out += '</tr>';
                    i++;
                });
            } else {
                out += '<tr>';
                out += '<td width="5%" style="vertical-align: middle;">&nbsp;</td>';
                out += '<td width="95%">';
                out += '<div class="col-xs-5 half-padding text-center">';
                out += '<h5 class="text-left"> No of cages</h5>';
                out += '</div>';
                out += '<div class="col-xs-5 half-padding text-center">';
                out += '<h5 class="text-left"> Weight</h5>';
                out += '</div>';
                out += '<div class="col-xs-2 half-padding">';
                out += '<h5 class="text-left">&nbsp;</h5>';
                out += '</div>';
                out += '</td>';
                out += '</tr>';
            }

            out += '<tr class="weighing_row">';
            out += '<td width="5%" style="vertical-align: middle;">' + i + '</td>';
            out += '<td width="95%">';
            out += '<div class="col-xs-5 half-padding">';
            out += '<div class="dealer-form">';
            out += '<input type="number"  style="border: 1px solid #777;" class="form-control text-right deliveryproductloadedweighing-cage_quantity" id="deliveryproductloadedweighing-cage_quantity" value="0" onclick="common.checkInputValueOnclick(this)" onblur="common.checkInputValueOnblur(this);" onkeyup="batchout.calculateLoadedDetails();">';
            out += '</div>';
            out += '</div>';
            out += '<div class="col-xs-5 half-padding">';
            out += '<div class="dealer-form">';
            out += '<input type="number" style="border: 1px solid #777;" class="form-control text-right deliveryproductloadedweighing-weight" id="deliveryproductloadedweighing-weight" value="0" step="any" onclick="common.checkInputValueOnclick(this)" onblur="common.checkInputValueOnblur(this);" onkeyup="batchout.calculateLoadedDetails(); batchout.changeInputMethod(this);">';
            out += '<input type="hidden" class="form-control text-right deliveryproductloadedweighing-input_method" value="MANUAL">';
            out += '</div>';
            out += '</div>';
            out += '<div class="col-xs-2 half-padding">';
            out += '<a class="btn btn-default" onclick="batchout.generateLoadedWeighing(this, ' + id + ');" data-original-title="Add Weighing"><i class="fa fa-check" aria-hidden="true"></i></a>';
            out += '</div>';
            out += '</td>';
            out += '</tr>';

        });
    }
    if (batchout.data.transfer_id != '' && batchout.data.transfer_id != null) {
        products = batchout.data.transfer.transferProducts;
    }
    out += '<tr>';
    out += '<td width="5%" style="vertical-align: middle;"></td>';
    out += '<td width="95%">';
    out += '<div class="col-xs-5 half-padding text-right">';
    out += '<span class="total_cages" style="font-weight:bold;">0</span>';
    out += '<input type="hidden" class="batchout-loaded_cages" value="0">';
    out += '</div>';
    out += '<div class="col-xs-5 half-padding text-right">';
    out += '<span class="total_weight" style="font-weight:bold;">0</span>';
    out += '</div>';
    out += '<div class="col-xs-2">';
    out += '</div>';
    out += '</td>';
    out += '</tr>';
    out += '</table>';
    out += '</div>';
    out += '</div>';
    out += '</section>';
    out += '</div>';
    out += '</div>';

    // Popup modal
    out += '<div class="modal fade" id="batchoutModal" role="dialog">';
    out += '<div class="modal-dialog">';

    out += '<div class="modal-content">';
    out += '<div class="modal-header">';
    out += '<button type="button" class="close popup-close" data-dismiss="modal">&times;</button>';
    out += '<h4 class="modal-title">Devices</h4>';
    out += '</div>';
    out += '<div class="modal-body" style="height: 450px;overflow:auto;">';
    out += '</div>';
    out += '</div>';

    //out += batchout.renderProductInfo(id);
    $(".batchout_form").html(out).enhanceWithin();
    batchout.calculateLoadedDetails();
    $('.selectpicker').selectpicker();

    /* BTScale.checkConnection();
     var intervalId = window.setInterval(function () {
     BTScale.checkConnection();
     }, 5000); */
    if (typeof id !== 'undefined' && id !== '') {
        $("#batchout .batchout_title").html('<a href="javascript:void(0);" class="ui-link" onclick="batchout.renderBirdsDenomination(' + id + ',\'\'); ">Denomination <i class="fa fa-lg fa-arrow-right theme-color"></i></a>');
    } else {
        $("#batchout .batchout_title").html('<a href="javascript:void(0);" class="ui-link" onclick="batchout.renderBirdsDenomination(\'\',\'\'); ">Denomination <i class="fa fa-lg fa-arrow-right theme-color"></i></a>');
    }
    closePopupWindow(id, 'close');
    $("#batchout .ui-btn-left i").removeClass("fa-bars");
    $("#batchout .ui-btn-left i").addClass("fa-arrow-left");
    $("#batchout .ui-btn-left").attr("onclick", "batchout.renderEmptyCage(" + id + ")");
    $("#batchout .page_header").html("Lifting");

};

batchout.calculateLoadedDetails = function () {
    var cages = 0;
    var total_cages = 0;
    var weight = 0;
    var total_weight = 0;
    $(batchout.data.delivery.deliveryProducts).each(function (pk, pv) {
        if (pv.deliveryProductLoadedWeighings.length > 0) {
            $(pv.deliveryProductLoadedWeighings).each(function (dk, dv) {
                total_cages = parseInt(total_cages) + parseInt(dv.cage_quantity);
                total_weight = parseFloat(total_weight) + parseFloat(dv.weight);
            });
        }
    });
    $('.weighing_row').each(function () {
        cages = $(this).find('.deliveryproductloadedweighing-cage_quantity').val();
        weight = $(this).find('.deliveryproductloadedweighing-weight').val();
        cages = (cages != '' ? cages : 0);
        weight = (weight != '' ? weight : 0);
        total_cages += parseInt(cages);
        total_weight += parseFloat(weight);
    });
    $('.total_cages').text(total_cages);
    $('.batchout-loaded_cages').val(total_cages);
    $('.total_weight').text(parseFloat(total_weight).toFixed(3));
};

batchout.generateLoadedWeighing = function (el, product_id) {
    if (product_id != '' && product_id != null) {
        var empty_cages = $('.batchout-empty_cages').val();
        var loaded_cages = $('.batchout-loaded_cages').val();
        if (parseInt(empty_cages) < parseInt(loaded_cages)) {
            user.alertPopup('warning', 'Loaded Cages count should match Empty cages count.');
            return false;
        }
        //common.alertLoading('batchout', 'Submitting data...');
        var data = {};
        var id = $(el).closest('.weighing_row').find('.deliveryproductloadedweighing-id').val();
        var cage_quantity = $(el).closest('.weighing_row').find('.deliveryproductloadedweighing-cage_quantity').val();
        var weight = $(el).closest('.weighing_row').find('.deliveryproductloadedweighing-weight').val();
        var method = $(el).closest('.weighing_row').find('.deliveryproductloadedweighing-input_method').val();
        if (cage_quantity <= 0) {
            user.alertPopup('warning', 'Cage Quantity Should be greater than zero.');
            return false;
        }
        if (weight <= 0) {
            user.alertPopup('warning', 'Cage Quantity Should be greater than or equal to zero.');
            return false;
        }
        data.delivery_product_id = product_id;
        data.cage_quantity = cage_quantity;
        data.weight = weight;
        data.input_method = method;
        var api = new $.RestClient(config.apiRoot);
        var rq;
        if (typeof id !== 'undefined' && id != "") {
            api.add('empty_weighing', {url: 'delivery-product-loaded-weighings/' + id, stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key, sync: true});
            rq = api.empty_weighing.update(data);
        } else {
            api.add('empty_weighing', {url: 'delivery-product-loaded-weighings', stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key, sync: true});
            rq = api.empty_weighing.create(data);
        }
        rq.done(function (rs) {
            //closePopupWindow('batchout', 'close');
            //batchout.init();
            batchout.renderLoadedCage(product_id);
        }).fail(function (error) {
            /* var result = jQuery.parseJSON(error.responseText);
             $(result).each(function (index, value) {
             if (value.field != "") {
             alert(JSON.stringify(error));
             user.alertPopup('error', value.message);
             } else {
             alert(JSON.stringify(error));
             showApiErrorPopup(error);
             }
             }); */
        });
    }
};

batchout.removeLoadedWeighing = function (id, product_id) {
    var api = new $.RestClient(config.apiRoot);
    var rq;
    api.add('weighing', {url: 'delivery-product-loaded-weighings/' + id, stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key});
    rq = api.weighing.del();
    rq.done(function (rs) {
        batchout.renderLoadedCage(product_id);
    }).fail(function (error) {

    });
};

batchout.renderBirdsDenomination = function (id = '') {
    $(".batchout_form").removeClass("d-none");
    $(".batchout_list").addClass("d-none");
    $(".batchout_view").addClass("d-none");
    batchout.getData(batchout.data.id);
    var loaded_cages = 0;
    $(batchout.data.delivery.deliveryProducts).each(function (pk, pv) {
        if (pv.deliveryProductLoadedWeighings.length > 0) {
            $(pv.deliveryProductLoadedWeighings).each(function (dk, dv) {
                loaded_cages = parseInt(loaded_cages) + parseInt(dv.cage_quantity);
            });
        }
    });
    if (loaded_cages === 0) {
        user.alertPopup('warning', 'Loaded cages and empty weight cannot be zero or empty..');
        return;
    }
    if (batchout.data.method == 'CAGE') {
        var empty_cages = $('.batchout-empty_cages').val();
        if (parseInt(empty_cages) != parseInt(loaded_cages)) {
            user.alertPopup('warning', 'Loaded Cages count should match Empty cages count.');
            return false;
        }
    }
    //BTScale.disconnect();
    batchout.getData(batchout.data.id);
    var loaded_cages = 0;
    var loaded_weight = 0;
    var empty_cages = 0;
    var empty_weight = 0;
    var weight = 0;
    var birds = 0;
    var avg_wt = 0;
    var out = '';

    var empty_cages = 0;
    var empty_weight = 0;
    $(batchout.data.delivery.deliveryProducts).each(function (dpk, dpv) {
        $(dpv.deliveryProductEmptyWeighings).each(function (wk, wv) {
            empty_cages += parseInt(wv.cage_quantity);
            empty_weight += parseFloat(wv.weight);
        });
        $(dpv.deliveryProductLoadedWeighings).each(function (lk, lv) {
            loaded_cages += parseInt(lv.cage_quantity);
            loaded_weight += parseFloat(lv.weight);
        });
        if (dpv.deliveryProductBirdsDenominations.length > 0) {
            $(dpv.deliveryProductBirdsDenominations).each(function (dk, dv) {
                birds = parseInt(dv.cage_quantity) * parseInt(dv.bird_per_cage);
            });
        }
    });
    var out = '';
    out += '<div class="dealer_list_form" style="padding: 0px !important;">';
    out += '<section>';
    out += '<div class="box-body">';
    out += '<div class="form-wrapper">';
    out += '<h5 class="box-title"><a href="javascript:void(0)" class="ui-link"><i class="icon-farm"></i>' + batchout.data.house.farm.fullname + '</a></h5>';
    out += '<div class="col-sm-12 col-xs-12 no-padding"><h5 class="text-left">Customer: <span style="color:black;">' + batchout.data.delivery.customer.name + '</span></h5></div>';
    out += '<div class="col-sm-6 col-xs-6 no-padding"><h5 class="text-left">Empty Cages: <span style="color:black;">' + empty_cages + '</span><input type="hidden" class="batchout-empty_cages" value="' + empty_cages + '"></h5> </div>';
    out += '<div class="col-sm-6 col-xs-6 no-padding"><h5 class="text-left">Weight: <span style="color:black;">' + parseFloat(empty_weight).toFixed(3) + '</span></h5> </div>';
    out += '<div class="col-sm-6 col-xs-6 no-padding"><h5 class="text-left">Loaded Cages: <span style="color:black;">' + loaded_cages + '</span><input type="hidden" class="batchout-loaded_cages" value="' + loaded_cages + '"></h5> </div>';
    out += '<div class="col-sm-6 col-xs-6 no-padding"><h5 class="text-left">Weight: <span style="color:black;">' + parseFloat(loaded_weight).toFixed(3) + '</span></h5> </div>';
    out += '</div>';
    out += '</div>';
    out += '</section>';
    out += '</div>';

    out += '<div class="dealer_list_form" style="padding: 0px !important;">';
    out += '<section>';
    out += '<div class="login-page">';
    out += '<div class="box box-primary">';
    out += '<div class="box-header with-border">';
    out += '<h3 class="box-title">Birds Denomination</h3>';
    out += '</div>';
    out += '<div class="box-body">';
    out += '<table class="table birds_denomination_table">';
    var products;
    if (batchout.data.delivery_id != '' && batchout.data.delivery_id != null) {
        products = batchout.data.delivery.deliveryProducts;
        $(products).each(function (pk, pv) {
            var i = 1;
            if (pv.deliveryProductBirdsDenominations.length > 0) {
                $(pv.deliveryProductBirdsDenominations).each(function (dk, dv) {
                    if (dk == 0) {
                        out += '<tr>';
                        out += '<td width="5%" style="vertical-align: middle;">&nbsp;</td>';
                        out += '<td width="95%">';
                        out += '<div class="row">';
                        out += '<div class="col-xs-10 no-padding">';
                        out += '<div class="col-xs-4 half-padding text-center">';
                        out += '<h5 class="text-left"> No of cages</h5>';
                        out += '</div>';
                        out += '<div class="col-xs-4 half-padding text-center">';
                        out += '<h5 class="text-left"> Birds/Cage</h5>';
                        out += '</div>';
                        out += '<div class="col-xs-4 half-padding text-center">';
                        out += '<h5 class="text-left"> Birds</h5>';
                        out += '</div>';
                        out += '</div>';
                        out += '</div>';
                        out += '</td>';
                        out += '</tr>';
                    }
                    out += '<tr>';
                    out += '<td width="5%" style="vertical-align: middle;">' + i + '</td>';
                    out += '<td width="95%">';
                    out += '<div class="row">';
                    out += '<div class="col-xs-10 no-padding">';
                    out += '<div class="col-xs-4 half-padding">';
                    out += '<div class="dealer-form">';
                    out += '<div class="text-right">' + parseInt(dv.cage_quantity) + '</div>';
                    out += '<div class="help-block"></div>';
                    out += '</div>';
                    out += '</div>';
                    out += '<div class="col-xs-4 half-padding">';
                    out += '<div class="dealer-form">';
                    out += '<div class="text-right">' + parseInt(dv.bird_per_cage) + '</div>';
                    out += '<div class="help-block"></div>';
                    out += '</div>';
                    out += '</div>';
                    out += '<div class="col-xs-4 half-padding">';
                    out += '<div class="dealer-form">';
                    out += '<div class="text-right">' + parseInt(dv.bird_quantity) + '</div>';
                    out += '<div class="help-block"></div>';
                    out += '</div>';
                    out += '</div>';
                    out += '</div>';
                    out += '<div class="col-xs-2 half-padding">';
                    out += '<a class="btn btn-default" href="javascript:void(0);" onclick="batchout.removeBirdsDenomination(' + dv.id + ', ' + id + ');"><i class="fa fa-trash text-red"></i></a>';
                    out += '</div>';
                    out += '</div>';
                    out += '</td>';
                    out += '</tr>';
                    i++;
                });
            } else {
                out += '<tr>';
                out += '<td width="5%" style="vertical-align: top;">';
                out += '<h5 class="text-left"> &nbsp;</h5>';
                out += '</td>';
                out += '<td width="95%">';
                out += '<div class="row">';
                out += '<div class="col-xs-10 no-padding">';
                out += '<div class="col-xs-4 half-padding text-center">';
                out += '<h5 class="text-left"> No of cages</h5>';
                out += '</div>';
                out += '<div class="col-xs-4 half-padding text-center">';
                out += '<h5 class="text-left"> Birds/Cage</h5>';
                out += '</div>';
                out += '<div class="col-xs-4 half-padding text-center">';
                out += '<h5 class="text-left"> Birds</h5>';
                out += '</div>';
                out += '</div>';
                out += '<div class="col-xs-2 half-padding text-center">';
                out += '<h5 class="text-left"> &nbsp;</h5>';
                out += '</div>';
                out += '</div>';
                out += '</td>';
                out += '</tr>';
            }
            out += '<tr class="weighing_row">';
            out += '<td width="5%" style="vertical-align: middle;">' + i + '</td>';
            out += '<td width="95%">';
            out += '<div class="row">';
            out += '<div class="col-xs-10 no-padding">';
            out += '<div class="col-xs-4 half-padding">';
            out += '<div class="dealer-form">';
            out += '<input type="number"  style="border: 1px solid #777;"class="form-control text-right deliveryproductbirdsdenomination-cage_quantity" id="deliveryproductbirdsdenomination-cage_quantity" value="0" onclick="common.checkInputValueOnclick(this)" onblur="common.checkInputValueOnblur(this);" onkeyup="batchout.calculateDenominationDetails();">';
            out += '<div class="help-block"></div>';
            out += '</div>';
            out += '</div>';
            out += '<div class="col-xs-4 half-padding">';
            out += '<div class="dealer-form">';
            out += '<input type="number" style="border: 1px solid #777;" class="form-control text-right deliveryproductbirdsdenomination-bird_per_cage" id="deliveryproductbirdsdenomination-bird_per_cage" value="0" onclick="common.checkInputValueOnclick(this)" onblur="common.checkInputValueOnblur(this);" onkeyup="batchout.calculateDenominationDetails();">';
            out += '<div class="help-block"></div>';
            out += '</div>';
            out += '</div>';
            out += '<div class="col-xs-4 half-padding">';
            out += '<div class="dealer-form">';
            out += '<input type="number"  style="border: 1px solid #777;"class="form-control text-right deliveryproductbirdsdenomination-bird_quantity" value="0" readonly>';
            out += '<div class="help-block"></div>';
            out += '</div>';
            out += '</div>';
            out += '</div>';
            out += '<div class="col-xs-2 half-padding">';
            out += '<a class="btn btn-default" href="javascript:void(0);" onclick="batchout.generateBirdsDenomination(this, ' + id + ');"><i class="fa fa-check text-red"></i></a>';
            out += '</div>';

            out += '</div>';
            out += '</td>';
            out += '</tr>';
        });
    }
    if (batchout.data.transfer_id != '' && batchout.data.transfer_id != null) {
        products = batchout.data.transfer.transferProducts;
    }

    out += '<tr>';
    out += '<td width="5%" style="vertical-align: middle;"></td>';
    out += '<td width="95%">';
    out += '<div class="col-xs-10 no-padding">';
    out += '<div class="col-xs-4 text-right">';
    out += '<span class="total_cages" style="font-weight:bold;">0</span>';
    out += '<input type="hidden" class="batchout-denom_cages" value="0">';
    out += '</div>';
    out += '<div class="col-xs-4 text-right">&nbsp;</div>';
    out += '<div class="col-xs-4 text-right">';
    out += '<span class="total_birds" style="font-weight:bold;">0</span>';
    out += '</div>';
    out += '</div>';
    out += '<div class="col-xs-2">&nbsp;</div>';
    out += '</td>';
    out += '</tr>';
    out += '</table>';
    out += '</div>';
    weight = parseFloat(parseFloat(loaded_weight) - parseFloat(empty_weight)).toFixed(3);
    avg_wt = (parseInt(birds) > 0 ? parseFloat(parseFloat(weight) / parseInt(birds)).toFixed(3) : 0);
    out += '<div class="box-body no-padding">';
    out += '<table class="kv-grid-table table table-hover table-bordered table-striped kv-table-wrap">';
    out += '<tbody>';
    out += '<tr>';
    out += '<td>No. of Birds</td>';
    out += '<td class="text-right"><span class="summary_no_of_birds">' + parseInt(birds) + '</span></td>';
    out += '</tr>';
    out += '<tr>';
    out += '<td>Empty (Wt)</td>';
    out += '<td class="text-right"><span class="summary_empty_cages">' + parseFloat(empty_weight).toFixed(3) + '</span></td>';
    out += '</tr>';
    out += '<tr>';
    out += '<td width="50%">Loaded (Wt)</td>';
    out += '<td width="50%" class="text-right"><span class="summary_loaded_cages">' + parseFloat(loaded_weight).toFixed(3) + '</span></td>';
    out += '</tr>';
    out += '<tr>';
    out += '<td>Net Weight</td>';
    out += '<td class="text-right"><span class="summary_net_weight">' + parseFloat(weight).toFixed(3) + '</span></td>';
    out += '</tr>';
    out += '<tr>';
    out += '<td>Avg Wt/Birds</td>';
    out += '<td class="text-right"><span class="summary_avg_wt">' + parseFloat(avg_wt).toFixed(3) + '</span></td>';
    out += '</tr>';
    out += '</tbody>';
    out += '</table>';
    out += '</div>';


    out += '</div>';
    out += '</section>';
    out += '</div>';
    out += '</div>';

    //out += batchout.renderProductInfo(id);
    $(".batchout_form").html(out).enhanceWithin();
    batchout.calculateDenominationDetails();
    $('.selectpicker').selectpicker();
    $("#batchout .batchout_title").html('<a href="javascript:void(0);" class="ui-link" onclick="batchout.weighingSubmit(' + batchout.data.id + ', ' + id + ')">Summary <i class="fa fa-arrow-right theme-color"></i></a>');
    closePopupWindow(id, 'close');
    $("#batchout .ui-btn-left i").removeClass("fa-bars");
    $("#batchout .ui-btn-left i").addClass("fa-arrow-left");
    $("#batchout .ui-btn-left").attr("onclick", "batchout.renderLoadedCage(" + id + ")");
    $("#batchout .page_header").html("Lifting");
};

batchout.calculateDenominationDetails = function () {
    var empty_weight = 0;
    var loaded_weight = 0;
    var weight = 0;
    var cage_quantity = 0;
    var bird_per_cage = 0;
    var bird_quantity = 0;
    var total_cages = 0;
    var total_birds = 0;
    $(batchout.data.delivery.deliveryProducts).each(function (pk, pv) {
        $(pv.deliveryProductEmptyWeighings).each(function (dk, dv) {
            empty_weight = parseFloat(empty_weight) + parseFloat(dv.weight);
        });
        $(pv.deliveryProductLoadedWeighings).each(function (dk, dv) {
            loaded_weight = parseFloat(loaded_weight) + parseFloat(dv.weight);
        });
        if (pv.deliveryProductBirdsDenominations.length > 0) {
            $(pv.deliveryProductBirdsDenominations).each(function (dk, dv) {
                total_cages = parseInt(total_cages) + parseInt(dv.cage_quantity);
                total_birds = parseInt(total_birds) + parseInt(parseInt(dv.cage_quantity) * parseInt(dv.bird_per_cage));
            });
        }
    });
    $('.weighing_row').each(function () {
        cage_quantity = $(this).find('.deliveryproductbirdsdenomination-cage_quantity').val();
        bird_per_cage = $(this).find('.deliveryproductbirdsdenomination-bird_per_cage').val();
        cage_quantity = (cage_quantity != '' ? cage_quantity : 0);
        bird_per_cage = (bird_per_cage != '' ? bird_per_cage : 0);
        bird_quantity = parseInt(cage_quantity) * parseInt(bird_per_cage);
        $(this).find('.deliveryproductbirdsdenomination-bird_quantity').val(bird_quantity);
        total_cages = parseInt(total_cages) + parseInt(cage_quantity);
        total_birds = parseInt(total_birds) + parseInt(bird_quantity);
    });
    $('.total_cages').text(total_cages);
    $('.batchout-denom_cages').val(total_cages);
    $('.total_birds').text(total_birds);
    weight = parseFloat(loaded_weight) - parseFloat(empty_weight);
    $('.summary_no_of_birds').text(total_birds);
    if (parseInt(total_birds) > 0) {
        $('.summary_avg_wt').text(parseFloat(parseFloat(weight) / parseInt(total_birds)).toFixed(3));
    } else {
        $('.summary_avg_wt').text(parseFloat(0).toFixed(3));
    }
};

batchout.generateBirdsDenomination = function (el, product_id) {
    if (product_id != '' && product_id != null) {
        var loaded_cages = $('.batchout-loaded_cages').val();
        var denom_cages = $('.batchout-denom_cages').val();
        if (parseInt(denom_cages) > parseInt(loaded_cages)) {
            user.alertPopup('warning', 'Cages count should match with Empty and Loaded cages count.');
            return false;
        }
        //common.alertLoading('batchout', 'Submitting data...');
        var data = {};
        var id = $(el).closest('.weighing_row').find('.deliveryproductbirdsdenomination-id').val();
        var cage_quantity = $(el).closest('.weighing_row').find('.deliveryproductbirdsdenomination-cage_quantity').val();
        var bird_per_cage = $(el).closest('.weighing_row').find('.deliveryproductbirdsdenomination-bird_per_cage').val();
        var bird_quantity = $(el).closest('.weighing_row').find('.deliveryproductbirdsdenomination-bird_quantity').val();
        if (cage_quantity <= 0) {
            user.alertPopup('warning', 'Cage Quantity Should be greater than zero.');
            return false;
        }
        if (bird_per_cage < 0) {
            user.alertPopup('warning', 'Bird Per Cage Should be greater than or equal to zero.');
            return false;
        }
        data.delivery_product_id = product_id;
        data.cage_quantity = cage_quantity;
        data.bird_per_cage = bird_per_cage;
        data.bird_quantity = bird_quantity;
        var api = new $.RestClient(config.apiRoot);
        var rq;
        //console.log(id);
        if (typeof id !== 'undefined' && id != "") {
            api.add('denomination', {url: 'delivery-product-birds-denominations/' + id, stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key, sync: true});
            rq = api.denomination.update(data);
        } else {
            api.add('denomination', {url: 'delivery-product-birds-denominations', stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key, sync: true});
            rq = api.denomination.create(data);
        }
        rq.done(function (rs) {
            //closePopupWindow('batchout', 'close');
            //batchout.init();
            batchout.renderBirdsDenomination(product_id);
        }).fail(function (error) {
            /* var result = jQuery.parseJSON(error.responseText);
             $(result).each(function (index, value) {
             if (value.field != "") {
             alert(JSON.stringify(error));
             user.alertPopup('error', value.message);
             } else {
             alert(JSON.stringify(error));
             showApiErrorPopup(error);
             }
             }); */
        });
    }
};

batchout.removeBirdsDenomination = function (id, product_id) {
    var api = new $.RestClient(config.apiRoot);
    var rq;
    api.add('weighing', {url: 'delivery-product-birds-denominations/' + id, stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key});
    rq = api.weighing.del();
    rq.done(function (rs) {
        batchout.renderBirdsDenomination(product_id);
    }).fail(function (error) {

    });
};

batchout.renderProductForm = function (id, product_id) {
    batchout.getData(id);
    var out = '<div class="order_create_list">';
    out += '<section>';
    out += '<div class="col-xs-12 no-padding">';
    out += '<div class="form-wrapper">';
    out += '<h5 class="col-xs-9 text-left item-list-name"> Products </h5>';
    out += '<div class="col-xs-3 text-right">&nbsp;</div>';
    out += '<div class="order-item-list">';
    var delivery_info = {};
    $(batchout.data.delivery.deliveryProducts).each(function (key, val) {
        delivery_info = batchout.data.delivery;
        out += '<div class="order-item-form1 no-padding order-item-0">';
        out += '<div class="col-xs-12 no-padding">';
        out += '<div class="col-xs-8">';
        out += '<div onclick="order.loadProductForm(0);" class="order_product">' + val.product.name + '<br><span> (' + val.order_quantity + ' Kg X ' + val.rate + ')</span></div>';
        out += '<div>Birds (' + batchout.data.spenthens[key].houseHatches[0].quantity + ')</div>';
        out += '<div>Discount (' + val.discount_value + ' ' + (val.discount_type == "FIXED" ? "T" : "%") + ')</div>';
        out += '<div>Tax (' + (val.tax_id != '' && val.tax_id != null ? val.tax.rate : 0) + '%)</div>';
        out += '<div class="font-weight-bold">Amount</div>';
        out += '</div>';
        out += '<div class="col-xs-4">';
        out += '<div class="text-right">' + parseFloat(delivery_info.amount).toFixed(2) + '</div>';
        out += '<div class="text-right">&nbsp;</div>';
        out += '<div class="text-right">&nbsp;</div>';
        out += '<div class="text-right">' + parseFloat(val.discount_amount).toFixed(2) + '</div>';
        out += '<div class="text-right">' + parseFloat(val.tax_amount).toFixed(2) + '</div>';
        out += '<div class="text-right font-weight-bold">' + parseFloat(val.total).toFixed(2) + '</div>';
        out += '</div>';
        out += '</div>';
        out += '</div>';
        out += '</div>';
    });
    out += '<div class="order-item-list-total">';
    out += '<div class="col-xs-7" style="padding:10px !important;padding-top: 10px;">';
    out += '<div class="text-right">Sub Total</div>';
    out += '</div>';
    out += '<div class="col-xs-5" style="padding:10px !important;padding-top: 10px;">';
    out += '<div class="text-right">' + parseFloat(delivery_info.amount).toFixed(2) + '</div>';
    out += '<input type="hidden" id="delivery-amount" value="' + delivery_info.amount + '">';
    out += '</div>';
    out += '<div class="col-xs-7" style="padding:10px !important;">';
    out += '<div class="text-right">Discount</div>';
    out += '</div>';
    out += '<div class="col-xs-5" style="padding:10px !important;">';
    out += '<div class="text-right">' + parseFloat(delivery_info.discount).toFixed(2) + '</div>';
    out += '</div>';
    out += '<div class="col-xs-7" style="padding:10px !important;">';
    out += '<div class="text-right">CGST</div>';
    out += '</div>';
    out += '<div class="col-xs-5" style="padding:10px !important;">';
    out += '<div class="text-right">' + parseFloat(parseFloat(delivery_info.tax) / 2).toFixed(2) + '</div>';
    out += '</div>';
    out += '<div class="col-xs-7" style="padding:10px !important;">';
    out += '<div class="text-right">SGST</div>';
    out += '</div>';
    out += '<div class="col-xs-5" style="padding:10px !important;">';
    out += '<div class="text-right">' + parseFloat(parseFloat(delivery_info.tax) / 2).toFixed(2) + '</div>';
    out += '</div>';
    out += '<div class="col-xs-7" style="padding:10px !important;">';
    out += '<div class="text-right">Freight</div>';
    out += '</div>';
    out += '<div class="col-xs-5" style="padding-right:10px !important;">';
    out += '<input type="text" class="form-control text-right" value="' + parseFloat(delivery_info.freight).toFixed(2) + '" style="background-color: white;">';
    out += '</div>';
    out += '<div class="col-xs-7" style="padding:10px !important;">';
    out += '<div class="text-right">Charges</div>';
    out += '</div>';
    out += '<div class="col-xs-5" style="padding-right:10px !important;">';
    out += '<input type="text" class="form-control text-right" value="' + parseFloat(delivery_info.charges).toFixed(2) + '" style="background-color: white;">';
    out += '</div>';
    out += '<div class="col-xs-7" style="padding:10px !important;">';
    out += '<div class="text-right">Round Off</div>';
    out += '</div>';
    out += '<div class="col-xs-5" style="padding-right:10px !important;">';
    out += '<input type="text" class="form-control text-right" value="' + parseFloat(delivery_info.roundoff).toFixed(2) + '" style="background-color: white;">';
    out += '</div>';
    out += '<div class="col-xs-7" style="padding:10px !important;">';
    out += '<div class="text-right">Total</div>';
    out += '</div>';
    out += '<div class="col-xs-5" style="padding-right:10px !important;padding-bottom: 10px;">';
    out += '<div class="text-right">' + parseFloat(delivery_info.total).toFixed(2) + '</div>';
    out += '<input type="hidden" id="delivery-total" value="' + parseFloat(delivery_info.total).toFixed(2) + '">';
    out += '</div>';
    out += '</div>';
    out += '</div>';
    out += '</div>';
    out += '</section>';
    out += '</div>';
    $(".batchout_form").html(out).enhanceWithin();
    $('.selectpicker').selectpicker();
    if (typeof id !== 'undefined' && id !== '') {
        $("#batchout .batchout_title").html('<a href="javascript:void(0);" class="ui-link" onclick="batchout.closePanel(); ">Complete </a>');
    } else {
        $("#batchout .batchout_title").html('<a href="javascript:void(0);" class="ui-link" onclick="batchout.closePanel(); ">Complete </a>');
    }
    closePopupWindow(id, 'close');
    $("#batchout .ui-btn-left i").removeClass("fa-bars");
    $("#batchout .ui-btn-left i").addClass("fa-arrow-left");
    $("#batchout .ui-btn-left").attr("onclick", "batchout.renderBirdsDenomination(" + product_id + ")");
    $("#batchout .page_header").html("Lifting");
};

batchout.delivery_no = '';
batchout.toggleDeliveryno = function () {
    if ($('#delivery-manual_sequence').prop('checked') == true) {
        if (batchout.delivery_no == '' && $('#delivery-delivery_no').val() != '') {
            batchout.delivery_no = $('#delivery-delivery_no').val();
        }
        $('#delivery-delivery_no').val('');
        $('#delivery-delivery_no').focus();
        $('#delivery-delivery_no').prop('readonly', false);
    } else {
        $('#delivery-delivery_no').prop('readonly', true);
        $('#delivery-delivery_no').val(batchout.delivery_no);
    }
};

batchout.transfer_no = '';
batchout.toggleTransfer_no = function () {
    if ($('#transfer-manual_sequence').prop('checked') == true) {
        if (batchout.transfer_no == '' && $('#transfer-transfer_no').val() != '') {
            batchout.transfer_no = $('#transfer-transfer_no').val();
        }
        $('#transfer-transfer_no').val('');
        $('#transfer-transfer_no').focus();
        $('#transfer-transfer_no').prop('readonly', false);
    } else {
        $('#transfer-transfer_no').prop('readonly', true);
        $('#transfer-transfer_no').val(batchout.transfer_no);
    }
};

batchout.changeDueDate = function () {
    var batchout_date = $('#batchout-date').val();
    var due_terms = $('#delivery-due_terms').val();
    var num_days;
    switch (due_terms) {
        case '15 days':
            num_days = 15;
            break;
        case '30 days':
            num_days = 30;
            break;
        case '45 days':
            num_days = 45;
            break;
        case '90 days':
            num_days = 90;
            break;
        case 'end_of_month':
            num_days = 'end_of_month';
            break;
        case 'custom':
            num_days = '0';
            break;
        default:
            num_days = 0;
    }
    var dateEnd;
    var dates = new Date(batchout_date);
    if (num_days != "end_of_month" && num_days != "none") {
        dates.setDate(dates.getDate() + parseInt(num_days));
        dateEnd = dates.getFullYear() + '-' + ("0" + (dates.getMonth() + 1)).slice(-2) + '-' + ("0" + dates.getDate()).slice(-2);
    }
    if (num_days == 'end_of_month') {
        dates = new Date(dates.getFullYear(), dates.getMonth() + 1, 0);
        dateEnd = dates.getFullYear() + '-' + ("0" + (dates.getMonth() + 1)).slice(-2) + '-' + ("0" + dates.getDate()).slice(-2);
    }
    $('#delivery-due_date').val(dateEnd);
    if (num_days == 'none') {
        $('#delivery-due_date').val('');
    }

};

batchout.changeDueTerms = function () {
    $('#delivery-due_terms').val('custom');
};

batchout.basicFormSubmit = function (id) {
    if (validation.batchoutBasic()) {
        common.alertLoading('batchout', 'Submitting data...');
        var data = {};
        var delivery_array = {};
        data.company_id = user.company.id;
        data.date = $("#batchout-date").val();
        data.mode = $("#batchout-mode").val();
        data.employee_id = $("#batchout-employee_id").val();
        if (typeof farm.house_detail !== 'undefined') {
            data.house_id = farm.house_detail.id;
        }
        data.method = $("#batchout-method").val();
        data.scale_no = $("#batchout-scale_no").val();
        data.status = $("#batchout-status").val();
        delivery_array.date = data.date;
        delivery_array.mode = $("#delivery-mode").val();
        delivery_array.type = $("#delivery-type").val();
        delivery_array.against = $("#delivery-against").val();
        delivery_array.customer_id = $("#delivery-customer_id").val();
        delivery_array.reference = $("#delivery-reference").val();
        delivery_array.delivery_no = $("#delivery-delivery_no").val();
        delivery_array.manual_sequence = $('#delivery-manual_sequence').prop('checked') == true ? 1 : 0;
        delivery_array.due_terms = $("#delivery-due_terms").val();
        delivery_array.due_date = $("#delivery-due_date").val();
        delivery_array.truck_no = $("#delivery-truck_no").val();
        delivery_array.truck_in_dt = $("#delivery-truck_in_dt").val();
        delivery_array.truck_out_dt = $("#delivery-truck_out_dt").val();
        delivery_array.start_at = dbFormatDatetime();
        delivery_array.driver = $("#delivery-driver").val();
        delivery_array.contact = $("#delivery-contact").val();
        data.Delivery = delivery_array;
        var api = new $.RestClient(config.apiRoot);
        var rq;
        if (typeof id !== 'undefined' && id != "") {
            api.add('batchout', {url: 'batchouts/' + id, stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key, sync: true});
            rq = api.batchout.update(data);
        } else {
            api.add('batchout', {url: 'batchouts', stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key, sync: true});
            rq = api.batchout.create(data);
        }
        rq.done(function (rs) {
            batchout.data = rs;
            closePopupWindow('batchout', 'close');
            batchout.renderDeliveryForm(rs.id);
        }).fail(function (error) {
            var result = jQuery.parseJSON(error.responseText);
            $(result).each(function (index, value) {
                if (value.field != "") {
                    alert(JSON.stringify(error));
                    user.alertPopup('error', value.message);
                } else {
                    alert(JSON.stringify(error));
                    showApiErrorPopup(error);
                }
            });
        });
    }
};

batchout.generateSpenthen = function (id) {

    if (batchout.data?.delivery_id != '' && batchout.data?.delivery_id != null) {
        var hatchIdValid = true;
        var data = {};
        var delivery_array = {};
        var househatch_array = {};
        var pb_data = {};
        var deliveryproduct_array = {};
        data.mode = 'DELIVERY';
        data.status = 'PROCESS';
        delivery_array.status = 'COMPLETED';
        househatch_array['house_id'] = [];
        househatch_array['hatch_id'] = [];
        househatch_array['quantity'] = [];
        househatch_array['male'] = [];
        househatch_array['female'] = [];


        deliveryproduct_array['product_id'] = [];
        deliveryproduct_array['source'] = [];
        deliveryproduct_array['source_id'] = [];
        deliveryproduct_array['bird_condition'] = [];
        deliveryproduct_array['empty_weight'] = [];
        deliveryproduct_array['loaded_weight'] = [];
        deliveryproduct_array['order_quantity'] = [];
        deliveryproduct_array['quantity'] = [];
        var i = 0;
        var house_id = '';
        var hatch_id = '';
        var rows = 0;



        if (batchout.data.method == 'BULK') {

            $('.househatch_row').each(function () {
                house_id = $(this).find('select.househatch-house_id').val();
                hatch_id = $(this).find('select.househatch-hatch_id').val();
                quantity = $(this).find('input.househatch-quantity').val();
                male = $(this).find('input.househatch-male').val();
                female = $(this).find('input.househatch-female').val();
                empty_weight = $(this).find('input.househatch-empty_weight').val();
                loaded_weight = $(this).find('input.househatch-loaded_weight').val();
                weight = $(this).find('input.househatch-weight').val();
                if (house_id != '' && house_id != null && hatch_id != '' && hatch_id != null) {
                    househatch_array['house_id'][i] = $(this).find('select.househatch-house_id').val();
                    househatch_array['hatch_id'][i] = $(this).find('select.househatch-hatch_id').val();
                    if (farm && farm.farm_detail && farm.farm_detail.nature == "BREEDER") {

                        househatch_array['male'][i] = parseInt($(this).find('input.househatch-male').val()) || 0;
                        househatch_array['female'][i] = parseInt($(this).find('input.househatch-female').val()) || 0;
                        househatch_array['quantity'][i] = parseInt(househatch_array['male'][i]) + parseInt(househatch_array['female'][i]);
//                    console.log("Male Birds:", male);
//                    console.log("Female Birds:", female);
//                    console.log("Final Quantity Sent:", househatch_array['quantity'][i]);
                    } else {
                        househatch_array['quantity'][i] = parseInt($(this).find('input.househatch-quantity').val()) || 0;
                    }

                    deliveryproduct_array['product_id'][i] = $(this).find('input.househatch-product_id').val();
                    deliveryproduct_array['source'][i] = 'HOUSE';
                    deliveryproduct_array['source_id'][i] = $(this).find('select.househatch-house_id').val();
                    deliveryproduct_array['bird_condition'][i] = $(this).find('select.deliveryproduct-bird_condition').val();
                    deliveryproduct_array['empty_weight'][i] = $(this).find('input.househatch-empty_weight').val();
                    deliveryproduct_array['loaded_weight'][i] = $(this).find('input.househatch-loaded_weight').val();
                    deliveryproduct_array['order_quantity'][i] = $(this).find('input.househatch-weight').val();
                    deliveryproduct_array['quantity'][i] = $(this).find('input.househatch-weight').val();
                    rows++;
                }

                i++;
            });
        } else {
            var birdCondition = $("#deliveryproduct-bird_condition").val();
            househatch_array['house_id'][i] = batchout.data.house_id;
            if (batchout.data.house.activeHatches.length > 1) {
                // console.log(batchout.selectedHatchIdcage);
                var hatchId = batchout.selectedHatchIdcage;

                if (!hatchId) {
                    hatchIdValid = false;
                }

                if (!hatchIdValid) {
                    user.alertPopup('warning', 'Select Batch Name....');
                    return false;
                }
                househatch_array['hatch_id'][i] = batchout.selectedHatchIdcage;
            } else {
                househatch_array['hatch_id'][i] = batchout.data.house.activeHatches[0].id;
            }
            househatch_array['quantity'][i] = 0;
            deliveryproduct_array['product_id'][i] = batchout.data.house.activeHatches[0].product_id;
            if (farm && farm.farm_detail && farm.farm_detail.nature == "BROILER") {
                pb_data.placement_id = farm.house_detail.activeHatches[0].placement_id;
            }

            deliveryproduct_array['source'][i] = 'HOUSE';
            deliveryproduct_array['source_id'][i] = batchout.data.house_id;
            localStorage.setItem("birdCondition", birdCondition);

            deliveryproduct_array['bird_condition'][i] = birdCondition;
            deliveryproduct_array['empty_weight'][i] = 0;
            deliveryproduct_array['loaded_weight'][i] = 0;
            deliveryproduct_array['order_quantity'][i] = 0;
            deliveryproduct_array['quantity'][i] = 0;
            rows++;
        }
        if (rows > 0) {
//            console.log(househatch_array);
            common.alertLoading('batchout', 'Submitting data...');
            data.Delivery = delivery_array;
            data.HouseHatch = househatch_array;
            console.log(farm.farm_detail);
            if (farm && farm.farm_detail && farm.farm_detail.nature == "BROILER"&&farm.farm_detail.type !=="OWN") {
                data.PlacementBatchout = pb_data;
            }
            data.DeliveryProduct = deliveryproduct_array;
            //console.log("Hatch NAaame:", batchout.data.house.activeHatches[0].name);
            var api = new $.RestClient(config.apiRoot);
            var rq;
            if (typeof id !== 'undefined' && id != "") {
                //console.log('update');
                api.add('batchout', {url: 'batchouts/' + id, stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key, sync: true});
                rq = api.batchout.update(data);
            } else {
                api.add('batchout', {url: 'batchouts', stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key, sync: true});
                rq = api.batchout.create(data);
            }
            rq.done(function (rs) {
                batchout.getData(id);
                closePopupWindow('batchout', 'close');
                //batchout.init();
                //var product_id = batchout.data.delivery.deliveryProducts[0].id;
                batchout.renderEmptyCage(batchout.data.delivery.deliveryProducts[0].id);
                //batchout.renderDeliveryForm(rs.id);
            }).fail(function (error) {
                /* if (typeof id !== 'undefined' && id != '' && batchout.batchoutProducts.length > 0) {
                 $("#batchout .batchout_title").html('<a href="javascript:void(0);" class="ui-link" onclick="batchout.create(' + id + ',\'\'); ">Update </a>');
                 
                 } else {
                 if (batchout.batchoutProducts.length > 0) {
                 $("#batchout .batchout_title").html('<a href="javascript:void(0);" class="ui-link" onclick="batchout.create(\'\',\'\'); ">Submit </a>');
                 }
                 } */
                var result = jQuery.parseJSON(error.responseText);
                $(result).each(function (index, value) {
                    if (value.field != "") {
                        alert(JSON.stringify(error));
                        user.alertPopup('error', value.message);
                    } else {
                        alert(JSON.stringify(error));
                        showApiErrorPopup(error);
                    }
                });
            });
        }
    }
};

batchout.weighingSubmit = function (id, product_id) {
    if (batchout.data.delivery_id != '' && batchout.data.delivery_id != null) {
        var denom_cages = 0;
        $(batchout.data.delivery.deliveryProducts).each(function (pk, pv) {
            if (pv.deliveryProductBirdsDenominations.length > 0) {
                $(pv.deliveryProductBirdsDenominations).each(function (dk, dv) {
                    denom_cages = parseInt(denom_cages) + parseInt(dv.cage_quantity);
                });
            }
        });

        if (denom_cages === 0) {
            user.alertPopup('warning', 'No of  cages cannot be zero or empty..');
            return;
        }

        var loaded_cages = $('.batchout-loaded_cages').val();
        if (parseInt(denom_cages) != parseInt(loaded_cages)) {
            user.alertPopup('warning', 'Cages count should match with Empty and Loaded cages count.');
            return false;
        }
        common.alertLoading('batchout', 'Submitting data...');
        var products = batchout.data.delivery.deliveryProducts;
        var order_quantity = 0;
        var offer_quantity = 0;
        var empty_weight = 0;
        var loaded_weight = 0;
        var birds = 0;
        if (products.length > 0) {
            $(products).each(function (dpk, dpv) {
                offer_quantity = dpv.offer_quantity;
                $(dpv.deliveryProductEmptyWeighings).each(function (dk, dv) {
                    empty_weight += parseFloat(dv.weight);
                });
                $(dpv.deliveryProductLoadedWeighings).each(function (dk, dv) {
                    loaded_weight += parseFloat(dv.weight);
                });
                $(dpv.deliveryProductBirdsDenominations).each(function (dk, dv) {
                    birds += parseInt(dv.bird_quantity);
                });
            });
        }
        var weight = parseFloat(loaded_weight) - parseFloat(empty_weight);
        order_quantity = parseFloat(weight) - parseFloat(offer_quantity);
        var data = {};
        var delivery_array = {};
        var househatch_array = {};
        var deliveryproduct_array = {};
        data.mode = 'DELIVERY';
        delivery_array.end_at = dbFormatDatetime();
        //data.status = 'COMPLETED';
        delivery_array.status = 'COMPLETED';
        househatch_array['house_id'] = [];
        househatch_array['hatch_id'] = [];
        househatch_array['quantity'] = [];
        deliveryproduct_array['product_id'] = [];
        deliveryproduct_array['source'] = [];
        deliveryproduct_array['source_id'] = [];
        deliveryproduct_array['bird_condition'] = [];
        deliveryproduct_array['empty_weight'] = [];
        deliveryproduct_array['loaded_weight'] = [];
        deliveryproduct_array['order_quantity'] = [];
        deliveryproduct_array['quantity'] = [];
        var i = 0;
        if (batchout.data.method == 'BULK') {
            $('.househatch_row').each(function () {

                househatch_array['house_id'][i] = $(this).find('select.househatch-house_id').val();
                househatch_array['hatch_id'][i] = batchout.data.house.activeHatches[0].id;
                househatch_array['quantity'][i] = $(this).find('input.househatch-quantity').val();
                deliveryproduct_array['product_id'][i] = $(this).find('input.househatch-product_id').val();
                deliveryproduct_array['source'][i] = 'HOUSE';
                deliveryproduct_array['source_id'][i] = $(this).find('select.househatch-house_id').val();
                deliveryproduct_array['bird_condition'][i] = $(this).find('select.deliveryproduct-bird_condition').val();
                deliveryproduct_array['empty_weight'][i] = $(this).find('input.househatch-empty_weight').val();
                deliveryproduct_array['loaded_weight'][i] = $(this).find('input.househatch-loaded_weight').val();
                deliveryproduct_array['order_quantity'][i] = $(this).find('input.househatch-weight').val();
                deliveryproduct_array['quantity'][i] = $(this).find('input.househatch-weight').val();
                i++;
            });
        } else {
            var birdCondition = localStorage.getItem("birdCondition") || $("#deliveryproduct-bird_condition").val();
            househatch_array['house_id'][i] = batchout.data.house_id;
            if (batchout.data.house.activeHatches.length > 1) {
                househatch_array['hatch_id'][i] = batchout.selectedHatchIdcage;
            } else {
                househatch_array['hatch_id'][i] = batchout.data.house.activeHatches[0].id;
            }
            househatch_array['quantity'][i] = birds;
            deliveryproduct_array['product_id'][i] = batchout.data.house.activeHatches[0].product_id;
            deliveryproduct_array['source'][i] = 'HOUSE';
            deliveryproduct_array['source_id'][i] = batchout.data.house_id;
            deliveryproduct_array['bird_condition'][i] = birdCondition;
            deliveryproduct_array['empty_weight'][i] = empty_weight;
            deliveryproduct_array['loaded_weight'][i] = loaded_weight;
            deliveryproduct_array['order_quantity'][i] = order_quantity;
            deliveryproduct_array['quantity'][i] = weight;
        }
        data.Delivery = delivery_array;
        data.HouseHatch = househatch_array;
        data.DeliveryProduct = deliveryproduct_array;
//        console.log("weighsub Hatch id:", batchout.selectedHatchIdcage || batchout.data.house.activeHatches[0].id);
//        console.log("Submitted data weighsub:", data);

        var api = new $.RestClient(config.apiRoot);
        var rq;
        if (typeof id !== 'undefined' && id != "") {
            //console.log('update');
            api.add('batchout', {url: 'batchouts/' + id, stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key, sync: true});
            rq = api.batchout.update(data);
        } else {
            api.add('batchout', {url: 'batchouts', stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key, sync: true});
            rq = api.batchout.create(data);
        }
        rq.done(function (rs) {
            batchout.data = rs;
            closePopupWindow('batchout', 'close');
            //batchout.renderProductForm(rs.id, product_id);
            batchout.renderSummary(id, product_id);
        }).fail(function (error) {
            var result = jQuery.parseJSON(error.responseText);
            $(result).each(function (index, value) {
                if (value.field != "") {
                    alert(JSON.stringify(error));
                    user.alertPopup('error', value.message);
                } else {
                    alert(JSON.stringify(error));
                    showApiErrorPopup(error);
                }
            });
        });
    }
};

batchout.deliveryFormSubmit = function (id, product_id) {
    if (batchout.data.delivery_id != '' && batchout.data.delivery_id != null) {

        var hatchIdValid = true; // Flag to check hatch ID validity
        var birdsValid = true; // Flag to check "No of Birds" validity
        var breederValid = true;
        var isValidWeight = true;

// Check hatch_id and "No of Birds" for BULK method
        if (batchout.data.method == 'BULK') {
            $('.househatch_row').each(function () {
                var hatchId = $(this).find('select.househatch-hatch_id').val();
                var birdsCount = $(this).find('input.househatch-quantity').val();
                var male = parseInt($(this).find('.househatch-male').val()) || 0;
                var female = parseInt($(this).find('.househatch-female').val()) || 0;
                var emptyWeight = parseFloat($(this).find('input.househatch-empty_weight').val()) || 0;
                var loadedWeight = parseFloat($(this).find('input.househatch-loaded_weight').val()) || 0;
                // Check Hatch ID only if multiple active hatches exist

                if (emptyWeight >= loadedWeight) {
                    isValidWeight = false;
                }

                if (batchout.data.house.activeHatches.length > 1 && !hatchId) {
                    hatchIdValid = false;
                }

                // Check Birds Quantity in all cases
                if (farm && farm?.farm_detail && farm?.farm_detail?.nature == "BREEDER"||batchout.data?.house?.farm?.nature == 'BREEDER') {
                    if (male <= 0 || female <= 0) {
                        breederValid = false;
                    }
                } else {
                    // Check Birds Quantity in all cases
                    if (!birdsCount || birdsCount <= 0) {
                        birdsValid = false;
                    }
                }
            });
        } else { // For a single batch
            var hatchId = batchout.data.house.activeHatches[0]?.id || batchout.selectedHatchId;
            var birdsCount = $('.househatch-quantity').val();
            var male = parseInt($('.househatch-male').val()) || 0;
            var female = parseInt($('.househatch-female').val()) || 0;

            if (!hatchId) {
                hatchIdValid = false;
            }

            if (farm && farm.farm_detail && farm.farm_detail.nature == "BREEDER") {
                if (male <= 0 && female <= 0) {
                    breederValid = false;
                }
            } else {
                if (!birdsCount || birdsCount <= 0) {
                    birdsValid = false;
                }
            }
        }

// **Stop form submission if hatch_id or No of Birds is missing**
        if (!hatchIdValid) {
            user.alertPopup('warning', 'Batch Name should not be null.');
            return false; // Stop execution
        }

        if (!birdsValid) {
            user.alertPopup('warning', 'No of Birds should not be empty.');
            return false; // Stop execution
        }
        if (!breederValid) {
            user.alertPopup('warning', 'Quantity should not be empty.');
            return false; // Stop execution
        }
        if (!isValidWeight) {
            user.alertPopup('warning', 'Empty weight should be less than Loaded weight.');
            return false; // Stop execution
        }

// **Now, call alertLoading after validation has passed**
        common.alertLoading('batchout', 'Submitting data...');


        var products = batchout.data.delivery.deliveryProducts;
        var order_quantity = 0;
        var offer_quantity = 0;
        var empty_cages = 0;
        var loaded_weight = 0;
        var birds = 0;
        var Quantity = 0;
        var male = 0;
        var female = 0;
        var some_cage_weight = 0;
        if (products.length > 0) {
            $(products).each(function (dpk, dpv) {
                offer_quantity = dpv.offer_quantity;
                $(dpv.deliveryProductEmptyWeighings).each(function (dk, dv) {
                    empty_cages += parseInt(dv.cage_quantity);
                    some_cage_weight += parseFloat(dv.weight);
                });
                $(dpv.deliveryProductLoadedWeighings).each(function (dk, dv) {
                    loaded_weight += parseFloat(dv.weight);
                });
            });
        }
        //console.log(batchout.data.spenthens);
        if (batchout.data.spenthens.length > 0) {
            $(batchout.data.spenthens).each(function (sk, sv) {
                $(sv.houseHatches).each(function (hk, hv) {
                    birds += parseFloat(hv.quantity);
                    male += parseInt(hv.male);
                    female += parseInt(hv.female);

                });
            });
        }

        var weight = loaded_weight - (empty_cages * some_cage_weight); // Adjust for empty cages weight
        var order_quantity = weight - offer_quantity;
        Quantity = birds;

        var data = {};
        var delivery_array = {};
        var househatch_array = {};
        var deliveryproduct_array = {};
        data.mode = 'DELIVERY';
        delivery_array.end_at = dbFormatDatetime();
        data.status = 'PROCESS';
        delivery_array.status = 'COMPLETED';
        househatch_array['house_id'] = [];
        househatch_array['hatch_id'] = [];
        househatch_array['male'] = [];
        househatch_array['female'] = [];
        househatch_array['quantity'] = [];


        deliveryproduct_array['product_id'] = [];
        deliveryproduct_array['source'] = [];
        deliveryproduct_array['source_id'] = [];
        deliveryproduct_array['bird_condition'] = [];
        deliveryproduct_array['empty_weight'] = [];
        deliveryproduct_array['loaded_weight'] = [];
        deliveryproduct_array['order_quantity'] = [];
        deliveryproduct_array['quantity'] = [];
        var i = 0;

        if (batchout.data.method == 'BULK') {
            $('.househatch_row').each(function () {
                househatch_array['house_id'][i] = batchout.data.house_id;
//                househatch_array['hatch_id'][i] = batchout.data.house.activeHatches[0].id || batchout.selectedHatchId;
                if (batchout.data.house.activeHatches.length > 1) {
                    househatch_array['hatch_id'][i] = $(this).find('select.househatch-hatch_id').val();
                } else {
                    househatch_array['hatch_id'][i] = batchout.data.house.activeHatches[0].id;
                }
                //househatch_array['hatch_id'][i] = $(this).find('select.househatch-hatch_id').val();
                if (farm && farm.farm_detail && farm.farm_detail.nature == "BREEDER"||batchout?.data?.house?.farm?.nature == 'BREEDER') {

                    househatch_array['male'][i] = parseInt($(this).find('input.househatch-male').val()) || 0;
                    househatch_array['female'][i] = parseInt($(this).find('input.househatch-female').val()) || 0;
                    househatch_array['quantity'][i] = parseInt(househatch_array['male'][i]) + parseInt(househatch_array['female'][i]);

//                    console.log("Male Birds:", male);
//                    console.log("Female Birds:", female);
//                    console.log("Final Quantity Sent:", househatch_array['quantity'][i]);
                } else {
                    househatch_array['quantity'][i] = parseInt($(this).find('input.househatch-quantity').val()) || 0;
                }

                deliveryproduct_array['product_id'][i] = batchout.data.house.activeHatches[0].product_id;
                deliveryproduct_array['source'][i] = 'HOUSE';
                deliveryproduct_array['source_id'][i] = batchout.data.house_id;
                deliveryproduct_array['bird_condition'][i] = $(this).find('select.deliveryproduct-bird_condition').val();
                deliveryproduct_array['empty_weight'][i] = $(this).find('input.househatch-empty_weight').val();
                deliveryproduct_array['loaded_weight'][i] = $(this).find('input.househatch-loaded_weight').val();
                deliveryproduct_array['order_quantity'][i] = $(this).find('input.househatch-weight').val();
                deliveryproduct_array['quantity'][i] = $(this).find('input.househatch-weight').val();

                i++;
            });
            batchout.data.deliveryProducts = deliveryproduct_array;
        } else {
            househatch_array['house_id'][i] = batchout.data.house_id;
            househatch_array['hatch_id'][i] = batchout.data.house.activeHatches[0].id || batchout.selectedHatchId;
            househatch_array['quantity'][i] = birds;
            deliveryproduct_array['product_id'][i] = batchout.data.house.activeHatches[0].product_id;
            deliveryproduct_array['source'][i] = 'HOUSE';
            deliveryproduct_array['source_id'][i] = batchout.data.house_id;
            deliveryproduct_array['bird_condition'][i] = batchout.data.delivery.deliveryProducts[0].bird_condition;
            deliveryproduct_array['empty_cages'][i] = empty_cages;
            deliveryproduct_array['loaded_weight'][i] = loaded_weight;
            deliveryproduct_array['order_quantity'][i] = weight;
            deliveryproduct_array['quantity'][i] = weight;
        }
        data.Delivery = delivery_array;
        data.HouseHatch = househatch_array;
        data.DeliveryProduct = deliveryproduct_array;
//        console.log("Selected Hatch ID:", batchout.data.house.activeHatches[0].id || batchout.selectedHatchId);
//       console.log("Submitted data deliformsub:", data);
//        console.log("delivery array : ", delivery_array);
//        console.log("househatch array : ", househatch_array);
//        console.log("delivery product array : ", deliveryproduct_array);

        var api = new $.RestClient(config.apiRoot);
        var rq;
        if (typeof id !== 'undefined' && id != "") {
            api.add('batchout', {url: 'batchouts/' + id, stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key, sync: true});
            rq = api.batchout.update(data);
        } else {
            api.add('batchout', {url: 'batchouts', stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key, sync: true});
            rq = api.batchout.create(data);
        }

        rq.done(function (rs) {
            batchout.data = rs;
            closePopupWindow('batchout', 'close');
            batchout.renderSummary(id, product_id);
        }).fail(function (error) {
            var result = jQuery.parseJSON(error.responseText);
            $(result).each(function (index, value) {
                if (value.field != "") {
                    alert(JSON.stringify(error));
                    user.alertPopup('error', value.message);
                } else {
                    alert(JSON.stringify(error));
                    showApiErrorPopup(error);
                }
            });
        });
    }
};

batchout.productFormSubmit = function (el, id) {
    if (validation.batchoutProduct(el)) {
        common.alertLoading('batchout', 'Submitting data...');
        var data = {};
        var delivery_array = {};
        data.company_id = user.company.id;
        data.date = $("#batchout-date").val();
        data.mode = $("#batchout-mode").val();
        data.employee_id = $("#batchout-employee_id").val();
        data.method = $("#batchout-method").val();
        data.scale_no = $("#batchout-scale_no").val();
        data.status = $("#batchout-status").val();
        delivery_array.date = data.date;
        delivery_array.mode = $("#delivery-mode").val();
        delivery_array.type = $("#delivery-type").val();
        delivery_array.against = $("#delivery-against").val();
        delivery_array.customer_id = $("#delivery-customer_id").val();
        delivery_array.reference = $("#delivery-reference").val();
        delivery_array.delivery_no = $("#delivery-delivery_no").val();
        delivery_array.manual_sequence = $('#delivery-manual_sequence').prop('checked') == true ? 1 : 0;
        delivery_array.due_terms = $("#delivery-due_terms").val();
        delivery_array.due_date = $("#delivery-due_date").val();
        delivery_array.truck_no = $("#delivery-truck_no").val();
        delivery_array.truck_in_dt = $("#delivery-truck_in_dt").val();
        delivery_array.truck_out_dt = $("#delivery-truck_out_dt").val();
        delivery_array.driver = $("#delivery-driver").val();
        delivery_array.contact = $("#delivery-contact").val();
        //delivery_array.start_at = $("#delivery-start_at").val();
        data.farm_id = $("#househatch-farm_id").val();
        data.Delivery = delivery_array;
        var api = new $.RestClient(config.apiRoot);
        var rq;
        if (typeof id !== 'undefined' && id != "") {
            api.add('batchout', {url: 'batchouts/' + id, stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key});
            rq = api.batchout.update(data);
        } else {
            api.add('batchout', {url: 'batchouts', stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key});
            rq = api.batchout.create(data);
        }
        rq.done(function (rs) {
            batchout.data = rs;
            closePopupWindow('batchout', 'close');
            //batchout.init();
            /* if (data.status == 'COMPLETED') {
             batchout.closePanel();
             } else { */
            batchout.renderProductForm();
            //}
        }).fail(function (error) {
            /* if (typeof id !== 'undefined' && id != '' && batchout.batchoutProducts.length > 0) {
             $("#batchout .batchout_title").html('<a href="javascript:void(0);" class="ui-link" onclick="batchout.create(' + id + ',\'\'); ">Update </a>');
             
             } else {
             if (batchout.batchoutProducts.length > 0) {
             $("#batchout .batchout_title").html('<a href="javascript:void(0);" class="ui-link" onclick="batchout.create(\'\',\'\'); ">Submit </a>');
             }
             } */
            var result = jQuery.parseJSON(error.responseText);
            $(result).each(function (index, value) {
                if (value.field != "") {
                    alert(JSON.stringify(error));
                    user.alertPopup('error', value.message);
                } else {
                    alert(JSON.stringify(error));
                    showApiErrorPopup(error);
                }
            });
        });
    }
};

batchout.renderSummary = function (id, product_id, redirect = '') {
    common.alertLoading('batchout', 'Loading Summary...');
    batchout.getData(id);

    var farm_name;
    $(batchout.data.spenthens).each(function (sk, sv) {
        $(sv.houseHatches).each(function (hk, hv) {
            farm_name = hv.house.farm.fullname;
        });
    });
    $(".batchout_list").addClass('d-none');
    $(".batchout_form").addClass('d-none');
    $(".batchout_view").removeClass('d-none');
    $(".batchout_filter").addClass('d-none');
    $("#batchout #cd-nav").addClass("d-none");
    var result = '';
    result += '<div class="dealer_list_form" style="padding: 0px !important;">';
    result += '<section>';
    result += '<div class="box-body">';
    result += '<div class="form-wrapper">';
    result += '<h5 class="box-title"><div class="col-xs-8 no-padding"><a href="javascript:void(0)" class="ui-link"><i class="icon-farm"></i>' + farm_name + '</a></div><div class="col-xs-4 no-padding text-right"><a class="btn btn-default bluetooth_connect_btn ui-link" onclick="batchout.printSummary();"><i class="fa fa-print" aria-hidden="true"></i></a>&nbsp;&nbsp;<a href="javascript:void(0);" class="btn btn-default ui-link" onclick="batchout.export();"><i class="fa fa-share-alt fa-lg"></i></a></div></h5>';
    result += '</div>';
    result += '</div>';
    result += '</section>';
    result += '</div>';
    result += batchout.view();
    //console.log(result);
    $(".batchout_view").html(result);
    closePopupWindow('batchout', 'close');
    $("#batchout .ui-btn-left i").removeClass("fa-bars");
    $("#batchout .ui-btn-left i").addClass("fa-arrow-left");
    if (redirect == '') {
        if (batchout.data.method == 'BULK') {
            $("#batchout .ui-btn-left").attr("onclick", "batchout.renderDeliveryForm(" + batchout.data.id + ");");
        } else {
            $("#batchout .ui-btn-left").attr("onclick", "batchout.renderBirdsDenomination(" + product_id + ");");
        }
    } else {
        $("#batchout .ui-btn-left").attr("onclick", "batchout.closePanel();");
    }
    if (redirect == '') {
        $("#batchout .batchout_title").html('<a href="javascript:void(0);" class="ui-link" onclick="batchout.complete(' + batchout.data.id + ')">Complete</a>');
    } else {
        $("#batchout .batchout_title").html('');
    }
    $("#batchout .page_header").html("Lifting Summary");
};

batchout.view = function () {
    var delivery = batchout.data.delivery;
    var empty_count = 0;
    var loaded_count = 0;
    var cage_rows = 0;
    var empty_cages = 0;
    var loaded_cages = 0;
    var loaded_weight = 0;
    var empty_weight = 0;
    var net_weight = 0;
    var total_birds = 0;
    var i = 0;
    $(delivery.deliveryProducts).each(function (dpk, dpv) {
        $(dpv.deliveryProductEmptyWeighings).each(function (ek, ev) {
            empty_count++;
        });
        $(dpv.deliveryProductLoadedWeighings).each(function (ek, ev) {
            loaded_count++;
        });
        $(dpv.deliveryProductBirdsDenominations).each(function (ek, ev) {
            total_birds += parseInt(ev.bird_quantity);
        });
    });
    var farm_name;
    var farm_no;
    var house_info;
    $(batchout.data.spenthens).each(function (sk, sv) {
        $(sv.houseHatches).each(function (hk, hv) {
            farm_name = hv.house.farm.fullname;
            farm_no = hv.house.farm.farm_no;
            house_info = hv.house;
        });
    });

    var house_name;
    var house_no;
    $(batchout.data.spenthens).each(function (sk, sv) {
        $(sv.houseHatches).each(function (hk, hv) {
            house_name = hv.house.name;
            house_no = hv.house.house_no;
        });
    });
    if (parseInt(empty_count) < parseInt(loaded_count)) {
        cage_rows = loaded_count;
    } else {
        cage_rows = empty_count;
    }
    var out = '';
    out += '<div style="margin: 10px 8px;" id="lifing_content">';
    out += '<table width="100%" style="border: 1px solid #1070b0;">';
    out += '<thead>';
    out += '<tr>';
    out += '<th colspan="2" style="border:0px; padding: 2px; text-align: center;">';
    out += '<div>';
    out += '<h3 style=" vertical-align: middle;">';
    if (batchout.data.company.logo != '' && batchout.data.company.logo != null) {
        out += '<img style="max-width: 50px;" src="' + batchout.data.company.logo + '" />';
    }
    out += batchout.data.company.name;
    out += '</h3>';
    out += '</div>';
    out += '<div style="font-size: 12px; padding: 4px; font-weight: bold;">' + batchout.data.company.address + '</div>';
    out += '<div style="font-size: 12px; padding: 4px;">';
    if (batchout.data.company.email != '' && batchout.data.company.email != null) {
        out += 'E-mail : ' + batchout.data.company.email;
    }
    if (batchout.data.company.phone != '' && batchout.data.company.phone != null) {
        if (batchout.data.company.email != '' && batchout.data.company.email != null) {
            out += ', ';
        }
        out += 'Cell : ' + batchout.data.company.phone;
    }
    out += '</div>';
    out += '</th>';
    out += '</tr>';
    out += '</thead>';
    out += '<tbody>';
    out += '<tr>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;" id="batchout_header">';
    out += '<div style="font-weight:bold;">Dc No:</div>';
    out += '<div>' + delivery.delivery_no + '</div>';
    out += '</td>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    out += '<div style="font-weight:bold;">Date:</div>';
    out += '<div>' + formatDate(batchout.data.date) + '</div>';
    out += '</td>';
    out += '</tr>';
    out += '<tr>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="font-weight:bold;">Customer:</div>';
    out += '<div>' + delivery.customer.name + '</div>';
    out += '</td>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    out += '<div style="font-weight:bold;">Farmer:</div>';
    out += '<div>' + house_name + '</div>';
    out += '</td>';
    out += '</tr>';
    out += '<tr>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="font-weight:bold;">Customer Code:</div>';
    out += '<div>' + (delivery.customer.code != '' && delivery.customer.code != null ? delivery.customer.code : '&nbsp;') + '</div>';
    out += '</td>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    out += '<div style="font-weight:bold;">Farmer Code:</div>';
    out += '<div>' + house_no + '</div>';
    out += '</td>';
    out += '</tr>';
    var single_table_weighing = true;
    $(delivery.deliveryProducts).each(function (dpk, dpv) {
        if (parseInt(dpv.deliveryProductEmptyWeighings.length) != parseInt(dpv.deliveryProductLoadedWeighings.length)) {
            single_table_weighing = false;
        }
    });
    if (single_table_weighing) {
        $(delivery.deliveryProducts).each(function (dpk, dpv) {
            $(dpv.deliveryProductEmptyWeighings).each(function (ek, ev) {
                $(dpv.deliveryProductLoadedWeighings).each(function (lk, lv) {
                    if (dpv.deliveryProductEmptyWeighings[ek].cage_quantity != dpv.deliveryProductEmptyWeighings[ek].cage_quantity) {
                        single_table_weighing = false;
                    }
                });
            });
        });
    }

    batchout.empty = 0;
    batchout.loaded = 0;
    batchout.weight = 0;
    batchout.male = 0;
    batchout.female = 0;
    batchout.quantity = 0;
    batchout.average = 0;

    if (batchout.data.method == 'BULK') {

        let emptyWeight = 0;
        let loadedWeight = 0;
        let totalQuantity = 0;
        let averageWeight = 0;
        let weight = 0;
        let male = 0;
        let female = 0;


        batchout.data.delivery.deliveryProducts.forEach(product => {
            let productEmptyWeight = parseFloat(product.empty_weight) || 0;
            let productLoadedWeight = parseFloat(product.loaded_weight) || 0;
            let productQuantity = parseFloat(product.birds) || 0;
            let productMale = parseInt(product.male) || 0;
            let productFemale = parseInt(product.female) || 0;
            let productWeight = productLoadedWeight - productEmptyWeight;
    
            emptyWeight += productEmptyWeight;
            loadedWeight += productLoadedWeight;
            totalQuantity += productQuantity;
            weight += productWeight;
            male += productMale;
            female += productFemale;

            
            batchout.empty = emptyWeight;
            batchout.loaded = loadedWeight;
            batchout.weight = weight;
            batchout.male = male;
            batchout.female = female;
            batchout.quantity = totalQuantity;
        });
        
        // Loop through the active house hatches or bulk data
        // $('.househatch_row').each(function () {
        //     let currentEmptyWeight = parseFloat($(this).find('input.househatch-empty_weight').val()) || 0;
        //     let currentLoadedWeight = parseFloat($(this).find('input.househatch-loaded_weight').val()) || 0;
        //     let currentQuantity = parseFloat($(this).find('input.househatch-quantity').val()) || 0;
        //     let currentmale = parseInt($(this).find('input.househatch-male').val()) || 0;
        //     let currentfemale = parseInt($(this).find('input.househatch-female').val()) || 0;
        //     let currentweight = currentLoadedWeight - currentEmptyWeight;

        //     emptyWeight += currentEmptyWeight;
        //     loadedWeight += currentLoadedWeight;
        //     totalQuantity += currentQuantity;
        //     weight += currentweight;

        //     male += currentmale;
        //     female += currentfemale;

        //     batchout.empty = emptyWeight;
        //     batchout.loaded = loadedWeight;
        //     batchout.weight = weight;
        //     batchout.male = male;
        //     batchout.female = female;
        //     batchout.quantity = totalQuantity;

        // });

        if (farm && farm.farm_detail && farm.farm_detail.nature == "BREEDER"||batchout?.data?.house?.farm?.nature == 'BREEDER') {
            totalQuantity = male + female;
            batchout.quantity = totalQuantity;
            if (totalQuantity > 0) {
                averageWeight = (loadedWeight - emptyWeight) / totalQuantity;
                batchout.average = averageWeight;
            }
        } else {
            if (totalQuantity > 0) {
                averageWeight = (loadedWeight - emptyWeight) / totalQuantity;
                batchout.average = averageWeight;
            }
        }
        
        out += '<tr>';
        out += '<td colspan="2">';
        out += '<table width="100%">';
        out += '<thead>';
        out += '<tr>';
        out += '<th width="4%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;"><div style="font-weight:bold;">S.No</div></th>';
        out += '<th width="32%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
        out += '<div style="font-weight:bold;">Empty Weight</div>';
        out += '</th>';
        out += '<th width="32%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
        out += '<div style="font-weight:bold;">Loaded Weight</div>';
        out += '</th>';
        out += '<th width="32%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
        out += '<div style="font-weight:bold;">Total Quantity</div>';
        out += '</th>';
        out += '<th width="32%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
        out += '<div style="font-weight:bold;">Avg Weight</div>';
        out += '</th>';
        out += '</tr>';
        out += '</thead>';
        out += '<tbody>';

        out += '<tr>';
        out += '<td width="4%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right; font-weight:bold;">1</td>';
        out += `<td width="32%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right; font-weight:bold;">${emptyWeight}</td>`;
        out += `<td width="32%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right; font-weight:bold;">${loadedWeight}</td>`;
        out += `<td width="32%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right; font-weight:bold;">${totalQuantity}</td>`;
        out += `<td width="32%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right; font-weight:bold;">${averageWeight.toFixed(2)}</td>`;
        out += '</tr>';

        out += '</tbody>';
        out += '</table>';
        out += '</td>';
        out += '</tr>';
    } else if (single_table_weighing) {
        out += '<tr>';
        out += '<td colspan="2">';
        out += '<table width="100%">';
        out += '<thead>';
        out += '<tr>';
        out += '<th width="4%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;"><div style="font-weight:bold;">S.No</div></th>';
        out += '<th width="32%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
        out += '<div style="font-weight:bold;">Cages</div>';
        out += '</th>';
        out += '<th width="32%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
        out += '<div style="font-weight:bold;">Empty Weight</div>';
        out += '</th>';
        out += '<th width="32%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
        out += '<div style="font-weight:bold;">Loaded Weight</div>';
        out += '</th>';
        out += '</tr>';
        out += '</thead>';
        out += '<tbody>';
        i = 0;
        $(delivery.deliveryProducts).each(function (dpk, dpv) {
            $(dpv.deliveryProductEmptyWeighings).each(function (ek, ev) {
                out += '<tr>';
                out += '<td width="4%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right;">' + (i + 1) + '</td>';
                out += '<td width="32%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right;">' + ev.cage_quantity + '</td>';
                out += '<td width="32%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right;">' + parseFloat(ev.weight).toFixed(3) + '</td>';
                out += '<td width="32%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right;">' + parseFloat(dpv.deliveryProductLoadedWeighings[ek].weight).toFixed(3) + '</td>';
                out += '</tr>';
                empty_cages += parseInt(ev.cage_quantity);
                empty_weight += parseFloat(ev.weight);
                loaded_weight += parseFloat(dpv.deliveryProductLoadedWeighings[ek].weight);
                i++;
            });
        });
        out += '<tr>';
        out += '<td width="4%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right; font-weight:bold;">&nbsp;</td>';
        out += '<td width="32%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right; font-weight:bold;">' + empty_cages + '</td>';
        out += '<td width="32%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right; font-weight:bold;">' + parseFloat(empty_weight).toFixed(3) + '</td>';
        out += '<td width="32%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right; font-weight:bold;">' + parseFloat(loaded_weight).toFixed(3) + '</td>';
        out += '</tr>';
        out += '</tbody>';
        out += '</table>';
        out += '</td>';
        out += '</tr>';
    } else {
        out += '<tr>';
        out += '<td width="50%">';
        out += '<table width="100%">';
        out += '<thead>';
        out += '<tr>';
        out += '<th width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
        out += '<div style="font-weight:bold;">Empty Cages</div>';
        out += '</th>';
        out += '<th width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
        out += '<div style="font-weight:bold;">Weight</div>';
        out += '</th>';
        out += '</tr>';
        out += '</thead>';
        out += '<tbody>';
        i = 0;
        $(delivery.deliveryProducts).each(function (dpk, dpv) {
            $(dpv.deliveryProductEmptyWeighings).each(function (ek, ev) {
                out += '<tr>';
                out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right;">' + ev.cage_quantity + '</td>';
                out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right;">' + parseFloat(ev.weight).toFixed(3) + '</td>';
                out += '</tr>';
                empty_cages += parseInt(ev.cage_quantity);
                empty_weight += parseFloat(ev.weight);
                i++;
            });
            if (parseInt(i) < parseInt(cage_rows)) {
                out += '<tr>';
                out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right;">&nbsp;</td>';
                out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right;">&nbsp;</td>';
                out += '</tr>';
                i++;
            }
        });
        out += '<tr>';
        out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right; font-weight:bold;">' + empty_cages + '</td>';
        out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right; font-weight:bold;">' + parseFloat(empty_weight).toFixed(3) + '</td>';
        out += '</tr>';
        out += '</tbody>';
        out += '</table>';
        out += '</td>';
        out += '<td width="50%">';
        out += '<table width="100%">';
        out += '<thead>';
        out += '<tr>';
        out += '<th width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
        out += '<div style="font-weight:bold;">Loaded Cages</div>';
        out += '</th>';
        out += '<th width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
        out += '<div style="font-weight:bold;">Weight</div>';
        out += '</th>';
        out += '</tr>';
        out += '</thead>';
        out += '<tbody>';
        i = 0;
        $(delivery.deliveryProducts).each(function (dpk, dpv) {
            $(dpv.deliveryProductLoadedWeighings).each(function (lk, lv) {
                out += '<tr>';
                out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right;">' + lv.cage_quantity + '</td>';
                out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse; text-align: right;">' + parseFloat(lv.weight).toFixed(3) + '</td>';
                out += '</tr>';
                loaded_cages += parseInt(lv.cage_quantity);
                loaded_weight += parseFloat(lv.weight);
                i++;
            });
            if (parseInt(i) < parseInt(cage_rows)) {
                out += '<tr>';
                out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right;">&nbsp;</td>';
                out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse; text-align: right;">&nbsp;</td>';
                out += '</tr>';
                i++;
            }
        });
        out += '<tr>';
        out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right; font-weight: bold;">' + loaded_cages + '</td>';
        out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse; text-align: right; font-weight: bold;">' + parseFloat(loaded_weight).toFixed(3) + '</td>';
        out += '</tr>';
        out += '</tbody>';
        out += '</table>';
        out += '</td>';
        out += '</tr>';
    }
    out += '<tr>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="font-weight:bold;">Trader:</div>';
    out += '<div>&nbsp;</div>';
    out += '<div>&nbsp;</div>';
    out += '</td>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    out += '<div style="font-weight:bold;">Farmer With Seal:</div>';
    out += '<div>&nbsp;</div>';
    out += '<div>&nbsp;</div>';
    out += '</td>';
    out += '</tr>';
    out += '</tbody>';
    out += '</table>';
    out += '<div>&nbsp;</div>';
    out += '<table width="100%" style="border: 1px solid #1070b0;">';
    out += '<thead>';
    out += '<tr>';
    out += '<th width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="font-weight:bold;">Item Name</div>';
    out += '</th>';
    out += '<th width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    out += '<div style="font-weight:bold;">Details</div>';
    out += '</th>';
    out += '</tr>';
    out += '</thead>';
    out += '<tbody>';
    out += '<tr>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="">Scale No</div>';
    out += '</td>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    out += '<div style="">' + batchout.data.scale_no + '</div>';
    out += '</td>';
    out += '</tr>';
    out += '<tr>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="">Vehicle No</div>';
    out += '</td>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    out += '<div style="">' + batchout.data.delivery.truck_no + '</div>';
    out += '</td>';
    out += '</tr>';
    out += '<tr>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="">Driver Name</div>';
    out += '</td>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    out += '<div style="">' + batchout.data.delivery.driver + '</div>';
    out += '</td>';
    out += '</tr>';
    out += '<tr>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="">Total Cages</div>';
    out += '</td>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    out += '<div style="">' + empty_cages + '</div>';
    out += '</td>';
    out += '</tr>';
    out += '<tr>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="">Total Loaded Cages Wt.</div>';
    out += '</td>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    if (batchout.data.method == 'BULK') {
        out += '<div style="">' + batchout.loaded + '</div>';
    } else {
        out += '<div style="">' + parseFloat(loaded_weight).toFixed(3) + '</div>';
    }
    out += '</td>';
    out += '</tr>';
    out += '<tr>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="">Total Empty Cages Wt.</div>';
    out += '</td>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    if (batchout.data.method == 'BULK') {
        out += '<div style="">' + batchout.empty + '</div>';
    } else {
        out += '<div style="">' + parseFloat(empty_weight).toFixed(3) + '</div>';
    }
    out += '</td>';
    out += '</tr>';
    out += '<tr>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="">Birds Net Wt.</div>';
    out += '</td>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    if (batchout.data.method == 'BULK') {
        out += '<div style="">' + batchout.weight + '</div>';
    } else {
        out += '<div style="">' + parseFloat(net_weight = parseFloat(loaded_weight) - parseFloat(empty_weight)).toFixed(3) + '</div>';
    }
    out += '</td>';
    out += '</tr>';
    out += '<tr>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="">No of Birds</div>';
    out += '</td>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    if (batchout.data.method == 'BULK') {
        out += '<div style="">' + batchout.quantity + '</div>';
    } else {
        out += '<div style="">' + total_birds + '</div>';
    }
    out += '</td>';
    out += '</tr>';
    out += '<tr>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="">Avg.Wt/Birds</div>';
    out += '</td>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    if (batchout.data.method == 'BULK') {
        out += '<div style="">' + parseFloat(batchout.average).toFixed(3) + '</div>';
    } else {
        out += '<div style="">'  + parseFloat(parseFloat(net_weight) / parseInt(total_birds)).toFixed(3) + '</div>';
    }

    out += '</td>';
    out += '</tr>';
    // out += '<tr>';
    // out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    // out += '<div style="">Male</div>';
    // out += '</td>';
    // out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    // out += '<div style="">' + batchout.male + '</div>';
    // out += '</td>';
    // out += '</tr>';
    // out += '<tr>';
    // out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    // out += '<div style="">Female</div>';
    // out += '</td>';
    // out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    // out += '<div style="">' + batchout.female + '</div>';
    // out += '</td>';
    // out += '</tr>';
    out += '<tr>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="">Weighment<br>Supervisor</div>';
    out += '</td>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    out += '<div style="">' + delivery.deliveredBy.fullname + '</div>';
    out += '</td>';
    out += '</tr>';
    out += '<tr>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="">Veh. In Time.</div>';
    out += '</td>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    out += '<div style="">' + getTime(delivery.truck_in_dt != '' && delivery.truck_in_dt != null ? delivery.truck_in_dt : '') + '</div>';
    out += '</td>';
    out += '</tr>';
    out += '<tr>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="">Wt. St Time</div>';
    out += '</td>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    out += '<div style="">' + getTime(delivery.start_at != '' && delivery.start_at != null ? delivery.start_at : '') + '</div>';
    out += '</td>';
    out += '</tr>';
    out += '<tr>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="">Wt. Cl Time</div>';
    out += '</td>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    out += '<div style="">' + getTime(delivery.end_at != '' && delivery.end_at != null ? delivery.end_at : '') + '</div>';
    out += '</td>';
    out += '</tr>';
//    var birds = 0;
//
//    if (house_info && Array.isArray(house_info.activeHatches)) {
//        $(house_info.activeHatches).each(function (ak, av) {
//            birds += parseInt(av.quantity);
//        });
//    } else {
//        console.error("house_info or house_info.activeHatches is not defined or not an array.");
//    }

//    var birds = 0;
//    $(house_info.activeHatches).each(function (ak, av) {
//        birds += parseInt(av.quantity);
//    });
    var birds = 0;

// Check if house_info and activeHatches are valid
    if (house_info && Array.isArray(house_info.activeHatches)) {
        $(house_info.activeHatches).each(function (ak, av) {
            birds += parseInt(av.quantity, 10) || 0; // Ensure quantity is parsed as a number
        });
    } else {
        console.warn("house_info or activeHatches is undefined or not an array");
    }
    out += '<tr>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="">Bird Stock</div>';
    out += '</td>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    out += '<div style="">' + birds + '</div>';
    out += '</td>';
    out += '</tr>';

    var bird_condition = "";
    $(batchout.data.spenthens).each(function (sk, sv) {
        $(sv.houseHatches).each(function (hl, hv) {
            bird_condition += (bird_condition ? " ," : "") + hv.bird_condition;
        });
    });

    out += '<tr>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="">Bird Condition</div>';
    out += '</td>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    out += '<div style="">' + bird_condition + '</div>';
    out += '</td>';
    out += '</tr>';
    out += '<tr>';
    out += '<td colspan="2">';

    out += '<table width="100%">';
    out += '<thead>';
    out += '<tr>';
    out += '<th width="4%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="font-weight:bold;">S.No</div>';
    out += '</th>';
    out += '<th width="32%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="font-weight:bold;">Cages</div>';
    out += '</th>';
    out += '<th width="32%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="font-weight:bold;">Birds / Cage</div>';
    out += '</th>';
    out += '<th width="32%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    out += '<div style="font-weight:bold;">No. of Birds</div>';
    out += '</th>';
    out += '</tr>';
    out += '</thead>';
    out += '<tbody>';
    i = 0;
    var denom_cages = 0;
    var denom_bpm = 0;
    var denom_birds = 0;
    i = 0;
    $(delivery.deliveryProducts).each(function (dpk, dpv) {
        $(dpv.deliveryProductBirdsDenominations).each(function (lk, lv) {
            out += '<tr>';
            out += '<td style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right;">' + (i + 1) + '</td>';
            out += '<td style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right;">' + lv.cage_quantity + '</td>';
            out += '<td style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right;">' + lv.bird_per_cage + '</td>';
            out += '<td style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse; text-align: right;">' + lv.bird_quantity + '</td>';
            out += '</tr>';
            denom_cages += parseInt(lv.cage_quantity);
            denom_birds += parseInt(lv.bird_quantity);
            i++;
        });
    });
    out += '<tr>';
    out += '<td style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right; font-weight: bold;">&nbsp;</td>';
    out += '<td style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right; font-weight: bold;">' + denom_cages + '</td>';
    out += '<td style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse; text-align: right; font-weight: bold;">&nbsp;</td>';
    out += '<td style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse; text-align: right; font-weight: bold;">' + denom_birds + '</td>';
    out += '</tr>';
    out += '</tbody>';
    out += '</table>';
    out += '<table width="100%">';
    out += '<tbody>';
    out += '<tr>';
    out += '<td colspan="2" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    out += '<div style="font-weight:bold;">Description:</div>';
    out += '<div>&nbsp;</div>';
    out += '<div>&nbsp;</div>';
    out += '<div>&nbsp;</div>';
    out += '</td>';
    out += '</tr>';
    out += '<tr>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="font-weight:bold;">WS:</div>';
    out += '<div>&nbsp;</div>';
    out += '<div>&nbsp;</div>';
    out += '</td>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    out += '<div style="font-weight:bold;">ETS</div>';
    out += '<div>&nbsp;</div>';
    out += '<div>&nbsp;</div>';
    out += '</td>';
    out += '</tr>';
    out += '<tr>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="font-weight:bold;">Despatch:</div>';
    out += '<div>&nbsp;</div>';
    out += '<div>&nbsp;</div>';
    out += '</td>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    out += '<div style="font-weight:bold;">Manager:</div>';
    out += '<div>&nbsp;</div>';
    out += '<div>&nbsp;</div>';
    out += '</td>';
    out += '</tr>';
    out += '<tr>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-right: 1px solid #1070b0; border-collapse: collapse;">';
    out += '<div style="font-weight:bold;">Accounts:</div>';
    out += '<div>&nbsp;</div>';
    out += '<div>&nbsp;</div>';
    out += '</td>';
    out += '<td width="50%" style="border-top: 1px solid #1070b0; padding: 2px; border-collapse: collapse;">';
    out += '<div style="font-weight:bold;">Audit:</div>';
    out += '<div>&nbsp;</div>';
    out += '<div>&nbsp;</div>';
    out += '</td>';
    out += '</tr>';
    out += '</tbody>';
    out += '</table>';
    out += '</td>';
    out += '</tr>';
    out += '</tbody>';
    out += '</table>';
    out += '</div>';
    return out;
};

batchout.printSummary = function () {
    var delivery = batchout.data.delivery;
    var farm_name;
    var farm_no;
    $(batchout.data.spenthens).each(function (sk, sv) {
        $(sv.houseHatches).each(function (hk, hv) {
            farm_name = hv.house.farm.fullname;
            farm_no = hv.house.farm.farm_no;
        });
    });

    var out = '';
    out += '[C]************************************************\n';
    out += '[C]<u><font size="big"><b>' + batchout.data.company.name + '</b></font></u>\n';
    out += '[C]<font size="big">WEIGHMENT DETAILS</font>\n';
    out += '[C]************************************************\n';
    out += '[L]DATE  : ' + formatDate(batchout.data.data) + '\n';
    out += '[L]FARM  : ' + farm_name + '\n';
    out += '[L]CODE  : ' + farm_no + '\n';
    out += '[L]SUP.  : ' + delivery.deliveredBy.fullname + ' \n';
    out += '[L]DC.NO : ' + delivery.delivery_no + ' \n';
    out += '[L]TRADER: ' + delivery.customer.name + ' \n';
    out += '[L]DRIVER: ' + delivery.driver + ' \n';
    out += '[L]Veh.No: ' + delivery.truck_no + ' \n';
    out += '[L]Scale : ' + batchout.data.scale_no + '\n';
    out += '[L]W.St  : ' + formatDatetime(delivery.start_at) + ' \n';
    out += '[L]W.Et  : ' + formatDatetime(delivery.end_at) + '\n';
    var single_table_weighing = true;
    var narration = 'GOOD';
    $(delivery.deliveryProducts).each(function (dpk, dpv) {
        if (parseInt(dpv.deliveryProductEmptyWeighings.length) != parseInt(dpv.deliveryProductLoadedWeighings.length)) {
            single_table_weighing = false;
        }
    });
    if (single_table_weighing) {
        $(delivery.deliveryProducts).each(function (dpk, dpv) {
            $(dpv.deliveryProductEmptyWeighings).each(function (ek, ev) {
                $(dpv.deliveryProductLoadedWeighings).each(function (lk, lv) {
                    if (dpv.deliveryProductEmptyWeighings[ek].cage_quantity != dpv.deliveryProductEmptyWeighings[ek].cage_quantity) {
                        single_table_weighing = false;
                    }
                });
            });
        });
    }
    if (single_table_weighing) {
        out += '[C]------------------------------------------------\n';
        out += '[L]<b>S.No</b>[C]<b>Cages</b>[C]<b>Empty.Wt</b>[R]<b>Loaded.Wt</b> \n';
        out += '[C]------------------------------------------------\n';
        var i = 0;
        var empty_cages = 0;
        var empty_weight = 0;
        var loaded_weight = 0;
        $(delivery.deliveryProducts).each(function (dpk, dpv) {
            $(dpv.deliveryProductEmptyWeighings).each(function (ek, ev) {
                out += '[L]' + (i + 1) + '[R]' + ev.cage_quantity + '[R]' + parseFloat(ev.weight).toFixed(2) + '[R]' + parseFloat(dpv.deliveryProductLoadedWeighings[ek].weight).toFixed(2) + ' \n';
                empty_cages += parseInt(ev.cage_quantity);
                empty_weight += parseFloat(ev.weight);
                loaded_weight += parseFloat(dpv.deliveryProductLoadedWeighings[ek].weight);
                i++;
            });
        });
        out += '[C]------------------------------------------------\n';
        out += '[L]<b>TOTAL</b>[R]' + empty_cages + '[R]' + parseFloat(empty_weight).toFixed(2) + '[R]' + parseFloat(loaded_weight).toFixed(2) + ' \n';
        out += '[C]------------------------------------------------\n';
        out += '\n';
    } else {
        out += '[C]------------------------------------------------\n';
        out += '[L]<b>S.No</b>[C]<b>Emp.Cages</b>[R]<b>Weight</b> \n';
        out += '[C]------------------------------------------------\n';
        var i = 0;
        var empty_cages = 0;
        var empty_weight = 0;
        $(delivery.deliveryProducts).each(function (dpk, dpv) {
            $(dpv.deliveryProductEmptyWeighings).each(function (ek, ev) {
                out += '[L]' + (i + 1) + '[R]' + ev.cage_quantity + '[R]' + parseFloat(ev.weight).toFixed(2) + ' \n';
                empty_cages += parseInt(ev.cage_quantity);
                empty_weight += parseFloat(ev.weight);
                i++;
            });
        });
        out += '[C]------------------------------------------------\n';
        out += '[L]<b>TOTAL</b>[R]' + empty_cages + '[R]' + parseFloat(empty_weight).toFixed(2) + ' \n';
        out += '[C]------------------------------------------------\n';
        out += '\n';
        out += '[C]------------------------------------------------\n';
        out += '[L]<b>S.No</b>[C]<b>Load.Cages</b>[R]<b>Weight</b> \n';
        out += '[C]------------------------------------------------\n';
        var i = 0;
        var loaded_cages = 0;
        var loaded_weight = 0;
        $(delivery.deliveryProducts).each(function (dpk, dpv) {
            $(dpv.deliveryProductLoadedWeighings).each(function (ek, ev) {
                out += '[L]' + (i + 1) + '[R]' + ev.cage_quantity + '[R]' + parseFloat(ev.weight).toFixed(2) + ' \n';
                loaded_cages += parseInt(ev.cage_quantity);
                loaded_weight += parseFloat(ev.weight);
                i++;
            });
        });
        out += '[C]------------------------------------------------\n';
        out += '[L]<b>TOTAL</b>[R]' + loaded_cages + '[R]' + parseFloat(loaded_weight).toFixed(2) + ' \n';
        out += '[C]------------------------------------------------\n';
    }
    out += '\n';
    out += '[C]------------------------------------------------\n';
    out += '[L]<b>S.No</b>[C]<b>Cages</b>[C]<b>Birds/Cages</b>[R]<b>Birds</b> \n';
    out += '[C]------------------------------------------------\n';
    var i = 0;
    var denom_cages = 0;
    var denom_birds = 0;
    $(delivery.deliveryProducts).each(function (dpk, dpv) {
        $(dpv.deliveryProductBirdsDenominations).each(function (ek, ev) {
            out += '[L]' + (i + 1) + '[R]' + ev.cage_quantity + '[R]' + ev.bird_per_cage + '[R]' + ev.bird_quantity + ' \n';
            denom_cages += parseInt(ev.cage_quantity);
            denom_birds += parseInt(ev.bird_quantity);
            i++;
        });
    });
    var total_wt = parseFloat(loaded_weight) - parseFloat(empty_weight);
    out += '[C]------------------------------------------------\n';
    out += '[L]<b>TOTAL</b>[R]' + denom_cages + '[R][R]' + denom_birds + ' \n';
    out += '[C]------------------------------------------------\n';
    out += '[L]Tot.Birds  : ' + denom_birds + '\n';
    out += '[L]Tot.Wt     : ' + parseFloat(total_wt).toFixed(2) + '\n';
    out += '[L]Avg.Wt     : ' + parseFloat(parseFloat(total_wt) / parseFloat(denom_birds)).toFixed(3) + '\n';
    out += '[L]Narration  : ' + narration + ' BIRDS\n';
    out += '[C]************************************************\n';
    out += '[C]THANK YOU\n';
    out += '[C]************************************************\n';
    out += '[C]As on: ' + formatDatetime() + '\n';
    out += '\n';
    out += '[C]www.poultry.care\n';
    TPrinter.printText(out);
};

batchout.complete = function (id) {
    common.alertLoading('batchout', 'Completing Liting Process..');
    var data = {};
    data.status = 'COMPLETED';
    var api = new $.RestClient(config.apiRoot);
    var rq;
    if (typeof id !== 'undefined' && id != "") {
        api.add('batchout', {url: 'batchouts/' + id, stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key, sync: true});
        rq = api.batchout.update(data);
    } else {
        api.add('batchout', {url: 'batchouts', stringifyData: true, stripTrailingSlash: true, authKey: user.auth_key, sync: true});
        rq = api.batchout.create(data);
    }
    rq.done(function (rs) {
        closePopupWindow('batchout', 'close');
        if (typeof batchout.house !== 'undefined') {
            batchout.renderProcesses();
        } else {
            batchout.closePanel();
        }

    }).fail(function (error) {
        var result = jQuery.parseJSON(error.responseText);
        $(result).each(function (index, value) {
            if (value.field != "") {
                alert(JSON.stringify(error));
                user.alertPopup('error', value.message);
            } else {
                alert(JSON.stringify(error));
                showApiErrorPopup(error);
            }
        });
    });
};

batchout.export = function () {
    var title = 'Lifting ' + $("#batchout_header").text();
    common.alertLoading('lifting', 'Preparing lifting for sharing...');
    html2canvas(document.querySelector("#lifing_content")).then(canvas => {
        var image = canvas.toDataURL("image/jpeg");
        window.plugins.socialsharing.share(title, title, image, null /* url */, function () {
            closePopupWindow('lifting', 'close');
        }, function (errormsg) {
            closePopupWindow('lifting', 'close');
            alert(errormsg);
        });
    });
};

batchout.closePanel = function (other = '') {
    $("#batchout .batchout_list").removeClass("d-none");
    $("#cd-nav").removeClass("d-none");
    $("#batchout .batchout_form").addClass("d-none");
    $("#batchout .batchout_view").addClass("d-none");
    $("#batchout .ui-btn-left").attr("onclick", "openPanel();");
    $("#batchout .ui-btn-left i").addClass("fa-bars");
    $("#batchout .ui-btn-left i").removeClass("fa-arrow-left");
    $("#batchout .page_header").html("Liftings");
    $("#batchout .page_title").html('<a href="#notification" class="ui-link"><i style="color:#fff;" class="icon-bell-off-empty icon-lg" aria-hidden="true"></i></a>');
    batchout.pageBool = false;
    if (typeof batchout.house !== 'undefined') {
        $(":mobile-pagecontainer").pagecontainer("change", "#farm");
    } else {
        batchout.init();
}
};
